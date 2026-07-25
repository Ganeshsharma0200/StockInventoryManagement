import os
import threading
import time
from urllib.parse import urlparse
import requests
import ftplib
import logging
from queue import Queue
from protocol_handlers import HTTPDownloader, FTPDownloader

logger = logging.getLogger(__name__)

class SegmentedDownloader:
    """Handles segmented downloading using multiple connections"""
    
    def __init__(self, url, file_path, segments=4, on_progress=None, on_complete=None, on_error=None):
        self.url = url
        self.file_path = file_path
        self.segments = segments
        self.on_progress = on_progress
        self.on_complete = on_complete
        self.on_error = on_error
        
        self.total_size = 0
        self.downloaded_size = 0
        self.start_time = None
        self.status = 'pending'  # pending, active, paused, completed, error, cancelled
        self.segment_info = []
        self.segment_threads = []
        self.temp_files = []
        self.lock = threading.Lock()
        self.speed = '0 KB/s'
        self.eta = '--'
        self.last_update_time = 0
        self.last_downloaded_size = 0
        self.stop_event = threading.Event()
        self.protocol = urlparse(url).scheme.lower()
        
        # Create the protocol-specific downloader
        if self.protocol in ['http', 'https']:
            self.protocol_handler = HTTPDownloader()
        elif self.protocol == 'ftp':
            self.protocol_handler = FTPDownloader()
        else:
            raise ValueError(f"Unsupported protocol: {self.protocol}")

    def start(self):
        """Start the download process"""
        self.start_time = time.time()
        self.status = 'active'
        
        try:
            # Get file size and check if server supports range requests
            supports_range, self.total_size, filename = self.protocol_handler.get_file_info(self.url)
            
            # Update file path with filename if not specified
            if os.path.isdir(self.file_path):
                self.file_path = os.path.join(self.file_path, filename)
                
            logger.debug(f"Starting download of {self.url} to {self.file_path}")
            logger.debug(f"Total size: {self.total_size}, Range support: {supports_range}")
            
            # If server doesn't support range requests or file is too small, use single connection
            if not supports_range or self.total_size < 1024 * 1024 or self.segments <= 1:
                self.segments = 1
            
            # Calculate segment sizes
            segment_size = self.total_size // self.segments
            
            # Create temporary directory if it doesn't exist
            temp_dir = os.path.join(os.path.dirname(self.file_path), '.temp')
            os.makedirs(temp_dir, exist_ok=True)
            
            # Create and start segment threads
            for i in range(self.segments):
                start_byte = i * segment_size
                end_byte = (i + 1) * segment_size - 1 if i < self.segments - 1 else self.total_size - 1
                
                temp_file = os.path.join(temp_dir, f"{os.path.basename(self.file_path)}.part{i}")
                self.temp_files.append(temp_file)
                
                segment = {
                    'number': i,
                    'start_byte': start_byte,
                    'end_byte': end_byte,
                    'current_byte': start_byte,
                    'temp_file': temp_file,
                    'status': 'pending'
                }
                self.segment_info.append(segment)
                
                thread = threading.Thread(
                    target=self._download_segment,
                    args=(segment,)
                )
                thread.daemon = True
                self.segment_threads.append(thread)
                thread.start()
            
            # Start the progress updater thread
            progress_thread = threading.Thread(target=self._update_progress)
            progress_thread.daemon = True
            progress_thread.start()
            
        except Exception as e:
            logger.error(f"Error starting download: {str(e)}")
            self.status = 'error'
            if self.on_error:
                self.on_error(str(e))
    
    def _download_segment(self, segment):
        """Download a specific segment of the file"""
        segment['status'] = 'active'
        temp_file = segment['temp_file']
        start_byte = segment['start_byte']
        end_byte = segment['end_byte']
        
        try:
            # Check if temp file exists and is partially downloaded
            if os.path.exists(temp_file):
                file_size = os.path.getsize(temp_file)
                if file_size > 0:
                    start_byte += file_size
                    segment['current_byte'] = start_byte
            
            # If segment is already fully downloaded
            if start_byte >= end_byte:
                segment['status'] = 'completed'
                return
            
            # Download the segment
            self.protocol_handler.download_segment(
                self.url, 
                temp_file, 
                start_byte, 
                end_byte, 
                self._segment_progress_callback(segment),
                self.stop_event
            )
            
            segment['status'] = 'completed'
            
        except Exception as e:
            logger.error(f"Error downloading segment {segment['number']}: {str(e)}")
            segment['status'] = 'error'
            # If the stop event is not set, this is a genuine error
            if not self.stop_event.is_set():
                with self.lock:
                    if self.status != 'error':
                        self.status = 'error'
                        if self.on_error:
                            self.on_error(str(e))
    
    def _segment_progress_callback(self, segment):
        """Create a callback function for segment progress updates"""
        def callback(bytes_downloaded):
            if self.stop_event.is_set():
                return False  # Signal to stop the download
                
            with self.lock:
                # Update segment's current position
                segment['current_byte'] = segment['start_byte'] + bytes_downloaded
            return True  # Continue downloading
        return callback
    
    def _update_progress(self):
        """Update overall download progress"""
        while self.status in ['active', 'paused'] and not self.stop_event.is_set():
            if self.status == 'paused':
                time.sleep(1)
                continue
                
            with self.lock:
                # Calculate total downloaded bytes
                self.downloaded_size = sum(segment['current_byte'] - segment['start_byte'] 
                                        for segment in self.segment_info)
                
                # Calculate progress
                if self.total_size > 0:
                    progress = (self.downloaded_size / self.total_size) * 100
                else:
                    progress = 0
                
                # Calculate speed
                current_time = time.time()
                time_diff = current_time - self.last_update_time
                
                if time_diff >= 1:  # Update speed every second
                    if self.last_update_time > 0:
                        bytes_diff = self.downloaded_size - self.last_downloaded_size
                        speed_bps = bytes_diff / time_diff
                        
                        # Format speed
                        if speed_bps >= 1024 * 1024:
                            self.speed = f"{speed_bps / (1024 * 1024):.2f} MB/s"
                        else:
                            self.speed = f"{speed_bps / 1024:.2f} KB/s"
                        
                        # Calculate ETA
                        if speed_bps > 0:
                            remaining_bytes = self.total_size - self.downloaded_size
                            eta_seconds = remaining_bytes / speed_bps
                            
                            if eta_seconds < 60:
                                self.eta = f"{int(eta_seconds)} sec"
                            elif eta_seconds < 3600:
                                self.eta = f"{int(eta_seconds / 60)} min"
                            else:
                                self.eta = f"{int(eta_seconds / 3600)}h {int((eta_seconds % 3600) / 60)}m"
                        else:
                            self.eta = '--'
                    
                    self.last_update_time = current_time
                    self.last_downloaded_size = self.downloaded_size
                
                # Call progress callback
                if self.on_progress:
                    self.on_progress(progress, self.downloaded_size, self.total_size, self.speed, self.eta)
                
                # Check if download is complete
                all_completed = all(segment['status'] == 'completed' for segment in self.segment_info)
                any_error = any(segment['status'] == 'error' for segment in self.segment_info)
                
                if all_completed:
                    self._finalize_download()
                    break
                    
                if any_error and not self.stop_event.is_set():
                    self.status = 'error'
                    if self.on_error:
                        self.on_error("One or more segments failed to download")
                    break
            
            time.sleep(0.5)
    
    def _finalize_download(self):
        """Combine the downloaded segments into the final file"""
        try:
            # Create the output directory if it doesn't exist
            os.makedirs(os.path.dirname(os.path.abspath(self.file_path)), exist_ok=True)
            
            # Combine all segments into the final file
            with open(self.file_path, 'wb') as output_file:
                for temp_file in self.temp_files:
                    if os.path.exists(temp_file):
                        with open(temp_file, 'rb') as segment_file:
                            output_file.write(segment_file.read())
                        
                        # Delete temp file
                        try:
                            os.remove(temp_file)
                        except:
                            pass
            
            self.status = 'completed'
            if self.on_complete:
                self.on_complete(self.file_path)
                
        except Exception as e:
            logger.error(f"Error finalizing download: {str(e)}")
            self.status = 'error'
            if self.on_error:
                self.on_error(f"Error finalizing download: {str(e)}")
    
    def pause(self):
        """Pause the download"""
        if self.status == 'active':
            self.status = 'paused'
            self.stop_event.set()
            return True
        return False
    
    def resume(self):
        """Resume a paused download"""
        if self.status == 'paused':
            # Reset the stop event
            self.stop_event.clear()
            
            # Restart the download with existing progress
            self.start()
            return True
        return False
    
    def cancel(self):
        """Cancel the download and delete temporary files"""
        self.status = 'cancelled'
        self.stop_event.set()
        
        # Delete temp files
        for temp_file in self.temp_files:
            if os.path.exists(temp_file):
                try:
                    os.remove(temp_file)
                except:
                    pass
        
        return True
    
    def get_status(self):
        """Get the current status of the download"""
        return {
            'status': self.status,
            'progress': (self.downloaded_size / self.total_size) * 100 if self.total_size > 0 else 0,
            'total_size': self.total_size,
            'downloaded_size': self.downloaded_size,
            'speed': self.speed,
            'eta': self.eta,
            'segments': len(self.segment_info),
            'active_segments': sum(1 for segment in self.segment_info if segment['status'] == 'active'),
            'completed_segments': sum(1 for segment in self.segment_info if segment['status'] == 'completed'),
            'error_segments': sum(1 for segment in self.segment_info if segment['status'] == 'error')
        }
