"""
OpenAI client module.
Handles interaction with the OpenAI API.
"""
import os
import logging
from typing import Optional
from openai import OpenAI

from .config import OPENAI_API_KEY

logger = logging.getLogger(__name__)

# Create a singleton client
_openai_client = None

def get_openai_client() -> OpenAI:
    """
    Get the singleton OpenAI client instance.
    
    Returns:
        OpenAI client instance
    """
    global _openai_client
    
    if _openai_client is None:
        api_key = OPENAI_API_KEY
        
        if not api_key:
            logger.warning("OPENAI_API_KEY not found in environment variables. "
                          "Please set it to use OpenAI features.")
            # Use a placeholder key for initialization
            # This will fail when making API calls, but allows the app to start
            api_key = "placeholder_key"
        
        _openai_client = OpenAI(api_key=api_key)
        logger.info("OpenAI client initialized")
    
    return _openai_client

def test_api_connection() -> bool:
    """
    Test the OpenAI API connection.
    
    Returns:
        True if the connection is working, False otherwise
    """
    client = get_openai_client()
    
    try:
        # Make a simple API call to test the connection
        # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
        # do not change this unless explicitly requested by the user
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": "Hello, are you working?"}
            ],
            max_tokens=5
        )
        
        # Check if we got a response
        if response and hasattr(response, 'choices') and len(response.choices) > 0:
            logger.info("OpenAI API connection test successful")
            return True
        else:
            logger.error("OpenAI API connection test failed: empty response")
            return False
            
    except Exception as e:
        logger.error(f"OpenAI API connection test failed: {str(e)}", exc_info=True)
        return False
