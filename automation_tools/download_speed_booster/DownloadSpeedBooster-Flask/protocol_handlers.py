import os
import requests
import ftplib
import logging
from urllib.parse import urlparse

logger = logging.getLogger(__name__)

class HTTPDownloader:
    """Handles HTTP/HTTPS downloads with range support"""
    
    def get_file_info(self, url):
        """Get file size and check if server supports range requests"""
        try:
            # Send HEAD request to get headers
            response = requests.head(url, timeout=10, allow_redirects=True)
            response.raise_for_status()
            
            # Check if server supports range requests
            supports_range = 'accept-ranges' in response.headers and response.headers['accept-ranges'] == 'bytes'
            
            # Get content length
            content_length = int(response.headers.get('content-length', 0))
            
            # Extract filename from Content-Disposition header or URL
            filename = self._extract_filename(response.headers.get('content-disposition'), url)
            
            return supports_range, content_length, filename
        except Exception as e:
            logger.error(f"Error getting file info: {str(e)}")
            # If HEAD request fails, try with a GET request and Range header
            try:
                response = requests.get(url, headers={'Range': 'bytes=0-1'}, timeout=10, allow_redirects=True)
                response.raise_for_status()
                
                supports_range = response.status_code == 206
                
                # Get content length from Content-Range header
                if 'content-range' in response.headers:
                    content_range = response.headers['content-range']
                    total_size = int(content_range.split('/')[1])
                else:
                    total_size = int(response.headers.get('content-length', 0))
                
                filename = self._extract_filename(response.headers.get('content-disposition'), url)
                
                return supports_range, total_size, filename
            except Exception as inner_e:
                logger.error(f"Error getting file info with range request: {str(inner_e)}")
                # As a last resort, return minimal info
                return False, 0, self._extract_filename(None, url)
    
    def _extract_filename(self, content_disposition, url):
        """Extract filename from Content-Disposition header or URL"""
        if content_disposition:
            # Try to extract filename from Content-Disposition header
            import re
            match = re.search(r'filename="?([^"]+)"?', content_disposition)
            if match:
                return match.group(1)
        
        # Fall back to URL path
        parsed_url = urlparse(url)
        filename = os.path.basename(parsed_url.path)
        
        # If filename is empty, use a timestamp
        if not filename:
            import time
            filename = f"download_{int(time.time())}"
        
        return filename
    
    def download_segment(self, url, file_path, start_byte, end_byte, progress_callback, stop_event):
        """Download a specific segment of the file"""
        try:
            # Check if file exists and has content
            file_mode = 'ab' if os.path.exists(file_path) else 'wb'
            
            # Create headers with range
            headers = {'Range': f'bytes={start_byte}-{end_byte}'}
            
            # Start the request with streaming
            with requests.get(url, headers=headers, stream=True, timeout=30) as response:
                response.raise_for_status()
                
                # Write the content to file in chunks
                with open(file_path, file_mode) as f:
                    bytes_downloaded = 0
                    for chunk in response.iter_content(chunk_size=8192):
                        if stop_event.is_set():
                            logger.debug(f"Download interrupted at {start_byte + bytes_downloaded}")
                            return
                        
                        if chunk:
                            f.write(chunk)
                            bytes_downloaded += len(chunk)
                            
                            # Call progress callback
                            if not progress_callback(bytes_downloaded):
                                logger.debug("Progress callback signaled to stop download")
                                return
            
            logger.debug(f"Segment download completed: {start_byte}-{end_byte}")
            
        except Exception as e:
            logger.error(f"Error downloading segment {start_byte}-{end_byte}: {str(e)}")
            raise


class FTPDownloader:
    """Handles FTP downloads"""
    
    def get_file_info(self, url):
        """Get file size and check if server supports range requests"""
        try:
            parsed_url = urlparse(url)
            
            # Extract user, password and path
            path = parsed_url.path
            user = parsed_url.username or 'anonymous'
            password = parsed_url.password or 'anonymous@'
            
            # Connect to FTP server
            ftp = ftplib.FTP()
            ftp.connect(parsed_url.hostname, parsed_url.port or 21, timeout=10)
            ftp.login(user, password)
            
            # Get file size
            size = ftp.size(path)
            
            # Get filename
            filename = os.path.basename(path)
            
            # FTP supports resume
            supports_range = True
            
            ftp.quit()
            
            return supports_range, size, filename
        except Exception as e:
            logger.error(f"Error getting FTP file info: {str(e)}")
            # Return minimal info
            return False, 0, os.path.basename(urlparse(url).path)
    
    def download_segment(self, url, file_path, start_byte, end_byte, progress_callback, stop_event):
        """Download a specific segment of the file"""
        try:
            parsed_url = urlparse(url)
            
            # Extract user, password and path
            path = parsed_url.path
            user = parsed_url.username or 'anonymous'
            password = parsed_url.password or 'anonymous@'
            
            # Connect to FTP server
            ftp = ftplib.FTP()
            ftp.connect(parsed_url.hostname, parsed_url.port or 21, timeout=30)
            ftp.login(user, password)
            
            # Create/open output file
            file_mode = 'ab' if os.path.exists(file_path) else 'wb'
            
            with open(file_path, file_mode) as f:
                # Set position in output file
                if file_mode == 'ab':
                    f.seek(0, os.SEEK_END)
                
                # Callback for data received
                bytes_downloaded = 0
                
                def callback(data):
                    nonlocal bytes_downloaded
                    if stop_event.is_set():
                        return
                    
                    # Write data to file
                    f.write(data)
                    bytes_downloaded += len(data)
                    
                    # Call progress callback
                    if not progress_callback(bytes_downloaded):
                        raise Exception("Download cancelled")
                
                # Start downloading from specific position
                ftp.retrbinary(f'RETR {path}', callback, blocksize=8192, rest=start_byte)
            
            # Close connection
            ftp.quit()
            
        except Exception as e:
            logger.error(f"Error downloading FTP segment {start_byte}-{end_byte}: {str(e)}")
            raise
