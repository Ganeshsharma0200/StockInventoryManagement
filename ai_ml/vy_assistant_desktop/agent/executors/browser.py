"""
Browser executor module.
Handles browser-related commands like opening URLs, searching the web, etc.
"""
import logging
import webbrowser
import subprocess
import urllib.parse
from typing import Dict, Any, Optional

from ..memory import Memory

logger = logging.getLogger(__name__)

class BrowserExecutor:
    """Executes browser-related commands."""
    
    def __init__(self, memory: Memory):
        """
        Initialize the browser executor.
        
        Args:
            memory: Memory instance for context and history
        """
        self.memory = memory
        self.browser_map = {
            'chrome': 'chrome',
            'google chrome': 'chrome',
            'firefox': 'firefox',
            'edge': 'edge',
            'microsoft edge': 'edge',
            'safari': 'safari',
            'default': None  # Use system default browser
        }
        
        # Search engine URLs
        self.search_engines = {
            'google': 'https://www.google.com/search?q={}',
            'bing': 'https://www.bing.com/search?q={}',
            'duckduckgo': 'https://duckduckgo.com/?q={}',
            'yahoo': 'https://search.yahoo.com/search?p={}',
            'default': 'https://www.google.com/search?q={}'  # Default to Google
        }
    
    def open_url(self, url: str, browser: Optional[str] = None) -> Dict[str, Any]:
        """
        Open a URL in a browser.
        
        Args:
            url: URL to open
            browser: Optional browser to use
            
        Returns:
            Result dictionary
        """
        logger.info(f"Opening URL: {url} in browser: {browser or 'default'}")
        
        # Ensure URL has a scheme
        if not url.startswith(('http://', 'https://')):
            url = 'https://' + url
        
        try:
            # Get browser controller based on specified browser
            if browser and browser.lower() in self.browser_map:
                browser_controller = webbrowser.get(self.browser_map[browser.lower()])
            else:
                browser_controller = webbrowser
            
            # Open URL in browser
            browser_controller.open(url)
            
            return {
                "status": "success",
                "url": url,
                "browser": browser or "default"
            }
            
        except Exception as e:
            logger.error(f"Error opening URL {url}: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Could not open URL: {str(e)}"}
    
    def search_web(self, search_term: str, browser: Optional[str] = None, search_engine: str = 'google') -> Dict[str, Any]:
        """
        Search the web for a term.
        
        Args:
            search_term: Term to search for
            browser: Optional browser to use
            search_engine: Search engine to use
            
        Returns:
            Result dictionary
        """
        logger.info(f"Searching web for: {search_term} using {search_engine}")
        
        try:
            # URL encode the search term
            encoded_term = urllib.parse.quote_plus(search_term)
            
            # Get search URL template
            search_engine_lower = search_engine.lower()
            if search_engine_lower in self.search_engines:
                search_url = self.search_engines[search_engine_lower].format(encoded_term)
            else:
                search_url = self.search_engines['default'].format(encoded_term)
            
            # Open the search URL
            return self.open_url(search_url, browser)
            
        except Exception as e:
            logger.error(f"Error searching for {search_term}: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Could not search the web: {str(e)}"}
    
    def open_email(self, provider: str = 'gmail') -> Dict[str, Any]:
        """
        Open an email provider.
        
        Args:
            provider: Email provider to open
            
        Returns:
            Result dictionary
        """
        logger.info(f"Opening email provider: {provider}")
        
        # Email provider URLs
        email_providers = {
            'gmail': 'https://mail.google.com',
            'outlook': 'https://outlook.live.com',
            'yahoo': 'https://mail.yahoo.com',
            'protonmail': 'https://mail.proton.me',
            'default': 'https://mail.google.com'  # Default to Gmail
        }
        
        try:
            # Get email provider URL
            provider_lower = provider.lower()
            if provider_lower in email_providers:
                url = email_providers[provider_lower]
            else:
                url = email_providers['default']
            
            # Open the email provider
            return self.open_url(url)
            
        except Exception as e:
            logger.error(f"Error opening email provider {provider}: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Could not open email provider: {str(e)}"}
    
    def open_social_media(self, platform: str) -> Dict[str, Any]:
        """
        Open a social media platform.
        
        Args:
            platform: Social media platform to open
            
        Returns:
            Result dictionary
        """
        logger.info(f"Opening social media platform: {platform}")
        
        # Social media platform URLs
        social_media = {
            'facebook': 'https://www.facebook.com',
            'twitter': 'https://twitter.com',
            'linkedin': 'https://www.linkedin.com',
            'instagram': 'https://www.instagram.com',
            'youtube': 'https://www.youtube.com',
            'reddit': 'https://www.reddit.com',
            'tiktok': 'https://www.tiktok.com',
            'pinterest': 'https://www.pinterest.com',
            'default': 'https://www.google.com'  # Default to Google
        }
        
        try:
            # Get social media platform URL
            platform_lower = platform.lower()
            if platform_lower in social_media:
                url = social_media[platform_lower]
            else:
                return {"status": "error", "message": f"Unknown social media platform: {platform}"}
            
            # Open the social media platform
            return self.open_url(url)
            
        except Exception as e:
            logger.error(f"Error opening social media platform {platform}: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Could not open social media platform: {str(e)}"}
