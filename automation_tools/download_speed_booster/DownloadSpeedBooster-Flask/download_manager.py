import os
import threading
import time
import logging
from datetime import datetime
from urllib.parse import urlparse
import mimetypes
from flask import session
from app import db
from models import Download, DownloadSegment
from downloader import SegmentedDownloader

logger = logging.getLogger(__name__)

class DownloadManager:
    """Manages multiple downloads and their state"""
    
    def __init__(self):
        self.active_downloads = {}  # Dictionary of active downloaders
        self.settings = {
            'max_connections': 3,
            'segments_per_download': 4,
            'download_location': os.path.expanduser('~/Downloads'),
            'auto_retry': True,
            'max_retries': 3,
            'retry_delay': 5  # seconds
        }
        self.status_update_thread = None
        self.queue_processor_thread = None
        self.lock = threading.Lock()
        self.stop_event = threading.Event()
    
    def start_background_tasks(self):
        """Start background threads for status updates and queue processing"""
        if self.status_update_thread is None or not self.status_update_thread.is_alive():
            self.status_update_thread = threading.Thread(target=self._update_status_loop)
            self.status_update_thread.daemon = True
            self.status_update_thread.start()
        
        if self.queue_processor_thread is None or not self.queue_processor_thread.is_alive():
            self.queue_processor_thread = threading.Thread(target=self._process_queue_loop)
            self.queue_processor_thread.daemon = True
            self.queue_processor_thread.start()
    
    def add_download(self, url):
        """Add a new download to the queue"""
        from app import app
        
        # Parse URL to get filename
        parsed_url = urlparse(url)
        filename = os.path.basename(parsed_url.path)
        
        if not filename:
            filename = f"download_{int(time.time())}"
        
        # Guess file type
        file_type, _ = mimetypes.guess_type(url)
        if not file_type:
            file_type = "application/octet-stream"
        
        with app.app_context():
            # Create download record
            download = Download()
            download.url = url
            download.filename = filename
            download.status = 'pending'
            download.segments = self.settings['segments_per_download']
            download.file_type = file_type
            
            db.session.add(download)
            db.session.commit()
        
        # Start the background tasks if not already running
        self.start_background_tasks()
        
        return download.id
    
    def _process_queue_loop(self):
        """Process the download queue in a loop"""
        from app import app
        while not self.stop_event.is_set():
            try:
                with app.app_context():
                    with self.lock:
                        # Count active downloads
                        active_count = len([d for d in self.active_downloads.values() 
                                          if d.status == 'active'])
                        
                        # If we have room for more downloads, start pending ones
                        if active_count < self.settings['max_connections']:
                            # Get next pending download
                            pending_download = Download.query.filter_by(status='pending').order_by(Download.created_at).first()
                            
                            if pending_download:
                                self._start_download(pending_download)
            except Exception as e:
                logger.error(f"Error in queue processor: {str(e)}")
            
            time.sleep(1)
    
    def _start_download(self, download):
        """Start a download"""
        try:
            # Set file path
            file_path = os.path.join(self.settings['download_location'], download.filename)
            
            # Create downloader with callbacks
            downloader = SegmentedDownloader(
                url=download.url,
                file_path=file_path,
                segments=download.segments,
                on_progress=lambda progress, downloaded, total, speed, eta: self._progress_callback(download.id, progress, downloaded, total, speed, eta),
                on_complete=lambda file_path: self._complete_callback(download.id, file_path),
                on_error=lambda error: self._error_callback(download.id, error)
            )
            
            # Add to active downloads
            self.active_downloads[download.id] = downloader
            
            # Update database status
            download.status = 'active'
            db.session.commit()
            
            # Start the download
            downloader.start()
            
            return True
        except Exception as e:
            logger.error(f"Error starting download {download.id}: {str(e)}")
            download.status = 'error'
            download.error_message = str(e)
            db.session.commit()
            return False
    
    def _progress_callback(self, download_id, progress, downloaded, total, speed, eta):
        """Callback for download progress updates"""
        from app import app
        try:
            with app.app_context():
                download = Download.query.get(download_id)
                if download:
                    download.progress = progress
                    download.downloaded_size = downloaded
                    download.total_size = total
                    download.speed = speed
                    download.eta = eta
                    download.last_updated = datetime.utcnow()
                    db.session.commit()
        except Exception as e:
            logger.error(f"Error in progress callback for download {download_id}: {str(e)}")
    
    def _complete_callback(self, download_id, file_path):
        """Callback for download completion"""
        from app import app
        try:
            with app.app_context():
                download = Download.query.get(download_id)
                if download:
                    download.status = 'completed'
                    download.progress = 100
                    download.speed = '0 KB/s'
                    download.eta = '--'
                    download.completed_at = datetime.utcnow()
                    db.session.commit()
                
                # Remove from active downloads
                if download_id in self.active_downloads:
                    del self.active_downloads[download_id]
        except Exception as e:
            logger.error(f"Error in complete callback for download {download_id}: {str(e)}")
    
    def _error_callback(self, download_id, error):
        """Callback for download errors"""
        from app import app
        try:
            with app.app_context():
                download = Download.query.get(download_id)
                if download:
                    download.status = 'error'
                    download.error_message = error
                    download.last_updated = datetime.utcnow()
                    db.session.commit()
                    
                    # Check if we should retry
                    if self.settings['auto_retry'] and download.retry_count < self.settings['max_retries']:
                        logger.info(f"Scheduling retry for download {download_id}, attempt {download.retry_count + 1}")
                        download.retry_count += 1
                        download.status = 'pending'
                        db.session.commit()
                        
                        # Schedule retry after delay
                        threading.Timer(
                            self.settings['retry_delay'], 
                            self._retry_download, 
                            args=[download_id]
                        ).start()
                    else:
                        # Remove from active downloads if not retrying
                        if download_id in self.active_downloads:
                            del self.active_downloads[download_id]
        except Exception as e:
            logger.error(f"Error in error callback for download {download_id}: {str(e)}")
    
    def _retry_download(self, download_id):
        """Retry a failed download"""
        from app import app
        with app.app_context():
            download = Download.query.get(download_id)
            if download and download.status == 'pending':
                self._start_download(download)
    
    def _update_status_loop(self):
        """Update status of active downloads in a loop"""
        from app import app
        while not self.stop_event.is_set():
            try:
                with app.app_context():
                    with self.lock:
                        for download_id, downloader in list(self.active_downloads.items()):
                            # Get current status
                            status = downloader.get_status()
                            
                            # Update database if download still exists
                            download = Download.query.get(download_id)
                            if download:
                                download.status = status['status']
                                download.progress = status['progress']
                                download.total_size = status['total_size']
                                download.downloaded_size = status['downloaded_size']
                                download.speed = status['speed']
                                download.eta = status['eta']
                                download.last_updated = datetime.utcnow()
                                db.session.commit()
                            else:
                                # Download record doesn't exist, remove from active
                                logger.warning(f"Download {download_id} not found in database, removing from active downloads")
                                downloader.cancel()
                                del self.active_downloads[download_id]
            except Exception as e:
                logger.error(f"Error in status update loop: {str(e)}")
            
            time.sleep(1)
    
    def pause_download(self, download_id):
        """Pause a download"""
        try:
            download = Download.query.get(download_id)
            if not download:
                return False
            
            # If download is active, pause it
            if download_id in self.active_downloads:
                downloader = self.active_downloads[download_id]
                if downloader.pause():
                    download.status = 'paused'
                    db.session.commit()
                    return True
            
            # If download is pending, just mark as paused
            if download.status == 'pending':
                download.status = 'paused'
                db.session.commit()
                return True
                
            return False
        except Exception as e:
            logger.error(f"Error pausing download {download_id}: {str(e)}")
            return False
    
    def resume_download(self, download_id):
        """Resume a paused download"""
        try:
            download = Download.query.get(download_id)
            if not download or download.status != 'paused':
                return False
            
            # If download is in active_downloads, resume it
            if download_id in self.active_downloads:
                downloader = self.active_downloads[download_id]
                if downloader.resume():
                    download.status = 'active'
                    db.session.commit()
                    return True
            
            # Otherwise, mark as pending so queue processor will pick it up
            download.status = 'pending'
            db.session.commit()
            return True
        except Exception as e:
            logger.error(f"Error resuming download {download_id}: {str(e)}")
            return False
    
    def cancel_download(self, download_id):
        """Cancel a download"""
        try:
            download = Download.query.get(download_id)
            if not download:
                return False
            
            # If download is in active_downloads, cancel it
            if download_id in self.active_downloads:
                downloader = self.active_downloads[download_id]
                downloader.cancel()
                del self.active_downloads[download_id]
            
            # Update database status
            download.status = 'cancelled'
            db.session.commit()
            return True
        except Exception as e:
            logger.error(f"Error cancelling download {download_id}: {str(e)}")
            return False
    
    def update_settings(self, **kwargs):
        """Update download manager settings"""
        for key, value in kwargs.items():
            if key in self.settings:
                self.settings[key] = value
        return True
    
    def shutdown(self):
        """Shutdown the download manager gracefully"""
        self.stop_event.set()
        
        # Pause all active downloads
        for download_id, downloader in self.active_downloads.items():
            try:
                downloader.pause()
                
                # Update database status
                download = Download.query.get(download_id)
                if download:
                    download.status = 'paused'
            except:
                pass
        
        db.session.commit()
