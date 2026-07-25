"""
Language module for AI Desktop Assistant.
Provides multi-language support for commands.
"""
import logging
import json
from typing import Dict, Any, Optional, List
from openai import OpenAI

# Set up logging
logging.basicConfig(level=logging.INFO, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class LanguageModule:
    """Module for multi-language support."""
    
    def __init__(self, api_key: str, memory_module):
        """
        Initialize the language module.
        
        Args:
            api_key: OpenAI API key
            memory_module: Memory module instance
        """
        self.openai_client = OpenAI(api_key=api_key)
        self.memory_module = memory_module
        
        # Load supported languages from memory or use default
        self.supported_languages = memory_module.get_preference(
            "supported_languages",
            [
                {"code": "en", "name": "English", "native_name": "English"},
                {"code": "es", "name": "Spanish", "native_name": "Español"},
                {"code": "fr", "name": "French", "native_name": "Français"},
                {"code": "de", "name": "German", "native_name": "Deutsch"},
                {"code": "it", "name": "Italian", "native_name": "Italiano"},
                {"code": "pt", "name": "Portuguese", "native_name": "Português"},
                {"code": "ru", "name": "Russian", "native_name": "Русский"},
                {"code": "zh", "name": "Chinese", "native_name": "中文"},
                {"code": "ja", "name": "Japanese", "native_name": "日本語"},
                {"code": "ko", "name": "Korean", "native_name": "한국어"},
                {"code": "ar", "name": "Arabic", "native_name": "العربية"},
                {"code": "hi", "name": "Hindi", "native_name": "हिन्दी"},
                {"code": "nl", "name": "Dutch", "native_name": "Nederlands"},
                {"code": "sv", "name": "Swedish", "native_name": "Svenska"},
                {"code": "tr", "name": "Turkish", "native_name": "Türkçe"}
            ]
        )
        
        # Get user preferred language from memory or default to English
        self.current_language = memory_module.get_preference("preferred_language", "en")
        
        logger.info(f"Language module initialized with {len(self.supported_languages)} languages")
        logger.info(f"Current language: {self.current_language}")
    
    def detect_language(self, text: str) -> Dict[str, Any]:
        """
        Detect the language of the input text.
        
        Args:
            text: Input text
            
        Returns:
            Dictionary with detected language information
        """
        logger.info(f"Detecting language for: {text[:50]}..." if len(text) > 50 else f"Detecting language for: {text}")
        
        try:
            # Use OpenAI to detect the language
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {
                        "role": "system", 
                        "content": "You are a language detection expert. Analyze the provided text and determine "
                                 "the language it's written in. Return ONLY the ISO 639-1 language code (like 'en', 'es', 'fr', etc.) "
                                 "as your answer, nothing else."
                    },
                    {"role": "user", "content": f"Detect the language of this text: {text}"}
                ],
                temperature=0.1,
                max_tokens=10
            )
            
            content = response.choices[0].message.content
            detected_code = content.strip().lower() if content else "en"
            
            # Find the language in supported languages
            language_info = next((lang for lang in self.supported_languages if lang["code"] == detected_code), None)
            
            if not language_info:
                # Default to English if language not found
                language_info = next(lang for lang in self.supported_languages if lang["code"] == "en")
                detected_code = "en"
            
            logger.info(f"Detected language: {language_info['name']} ({detected_code})")
            
            return {
                "success": True,
                "detected_code": detected_code,
                "detected_language": language_info["name"],
                "native_name": language_info["native_name"]
            }
        
        except Exception as e:
            logger.error(f"Error detecting language: {str(e)}")
            return {
                "success": False,
                "detected_code": "en",
                "message": f"Error detecting language: {str(e)}"
            }
    
    def translate_to_english(self, text: str, source_language: Optional[str] = None) -> Dict[str, Any]:
        """
        Translate text to English if not already in English.
        
        Args:
            text: Text to translate
            source_language: Optional source language code
            
        Returns:
            Dictionary with translation results
        """
        # Skip if text is already in English
        if source_language == "en":
            return {
                "success": True,
                "translated_text": text,
                "source_language": "en",
                "target_language": "en",
                "was_translated": False
            }
        
        # Detect language if not provided
        if not source_language:
            detection_result = self.detect_language(text)
            if not detection_result["success"]:
                return {
                    "success": False,
                    "message": "Failed to detect language for translation",
                    "original_text": text
                }
            source_language = detection_result["detected_code"]
        
        # Skip if detected as English
        if source_language == "en":
            return {
                "success": True,
                "translated_text": text,
                "source_language": "en",
                "target_language": "en",
                "was_translated": False
            }
        
        logger.info(f"Translating from {source_language} to English")
        
        try:
            # Use OpenAI to translate
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {
                        "role": "system", 
                        "content": "You are a professional translator. Translate the provided text to English. "
                                 "Preserve the meaning, tone, and intent of the original text. Return ONLY the "
                                 "translated text, no explanations or notes."
                    },
                    {"role": "user", "content": f"Translate this text to English: {text}"}
                ],
                temperature=0.3,
                max_tokens=500
            )
            
            content = response.choices[0].message.content
            translated_text = content.strip() if content else text
            
            return {
                "success": True,
                "translated_text": translated_text,
                "original_text": text,
                "source_language": source_language,
                "target_language": "en",
                "was_translated": True
            }
        
        except Exception as e:
            logger.error(f"Error translating to English: {str(e)}")
            return {
                "success": False,
                "message": f"Error translating to English: {str(e)}",
                "original_text": text
            }
    
    def translate_from_english(self, text: str, target_language: str) -> Dict[str, Any]:
        """
        Translate text from English to the target language.
        
        Args:
            text: English text to translate
            target_language: Target language code
            
        Returns:
            Dictionary with translation results
        """
        # Skip if target is English
        if target_language == "en":
            return {
                "success": True,
                "translated_text": text,
                "source_language": "en",
                "target_language": "en",
                "was_translated": False
            }
        
        # Find the language in supported languages
        language_info = next((lang for lang in self.supported_languages if lang["code"] == target_language), None)
        
        if not language_info:
            return {
                "success": False,
                "message": f"Unsupported target language: {target_language}",
                "original_text": text
            }
        
        logger.info(f"Translating from English to {language_info['name']}")
        
        try:
            # Use OpenAI to translate
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024.
                messages=[
                    {
                        "role": "system", 
                        "content": f"You are a professional translator. Translate the provided text from English to {language_info['name']}. "
                                 "Preserve the meaning, tone, and intent of the original text. Return ONLY the "
                                 "translated text, no explanations or notes."
                    },
                    {"role": "user", "content": f"Translate this text to {language_info['name']}: {text}"}
                ],
                temperature=0.3,
                max_tokens=500
            )
            
            content = response.choices[0].message.content
            translated_text = content.strip() if content else text
            
            return {
                "success": True,
                "translated_text": translated_text,
                "original_text": text,
                "source_language": "en",
                "target_language": target_language,
                "was_translated": True
            }
        
        except Exception as e:
            logger.error(f"Error translating from English: {str(e)}")
            return {
                "success": False,
                "message": f"Error translating from English: {str(e)}",
                "original_text": text
            }
    
    def set_preferred_language(self, language_code: str) -> Dict[str, Any]:
        """
        Set the user's preferred language.
        
        Args:
            language_code: ISO 639-1 language code
            
        Returns:
            Dictionary with result
        """
        # Check if language is supported
        language_info = next((lang for lang in self.supported_languages if lang["code"] == language_code), None)
        
        if not language_info:
            return {
                "success": False,
                "message": f"Unsupported language: {language_code}"
            }
        
        # Set the preferred language
        self.current_language = language_code
        self.memory_module.set_preference("preferred_language", language_code)
        
        logger.info(f"Preferred language set to: {language_info['name']} ({language_code})")
        
        return {
            "success": True,
            "message": f"Preferred language set to: {language_info['name']}",
            "language_code": language_code,
            "language_name": language_info["name"],
            "native_name": language_info["native_name"]
        }
    
    def get_preferred_language(self) -> Dict[str, Any]:
        """
        Get the user's preferred language.
        
        Returns:
            Dictionary with language information
        """
        language_info = next((lang for lang in self.supported_languages if lang["code"] == self.current_language), None)
        
        if not language_info:
            # Default to English if language not found
            language_info = next(lang for lang in self.supported_languages if lang["code"] == "en")
            self.current_language = "en"
        
        return {
            "success": True,
            "language_code": self.current_language,
            "language_name": language_info["name"],
            "native_name": language_info["native_name"]
        }
    
    def get_supported_languages(self) -> Dict[str, Any]:
        """
        Get the list of supported languages.
        
        Returns:
            Dictionary with supported languages
        """
        return {
            "success": True,
            "languages": self.supported_languages,
            "count": len(self.supported_languages)
        }
    
    def process_command(self, text: str) -> Dict[str, Any]:
        """
        Process a command in any language.
        
        Args:
            text: Command text in any language
            
        Returns:
            Dictionary with processed command information
        """
        # Detect the language
        detection_result = self.detect_language(text)
        detected_language = detection_result.get("detected_code", "en")
        
        # If not in English, translate to English for processing
        if detected_language != "en":
            translation_result = self.translate_to_english(text, detected_language)
            
            if not translation_result["success"]:
                return {
                    "success": False,
                    "message": "Failed to translate command for processing",
                    "original_text": text,
                    "detected_language": detected_language
                }
            
            return {
                "success": True,
                "processed_text": translation_result["translated_text"],
                "original_text": text,
                "detected_language": detected_language,
                "was_translated": True
            }
        
        # If already in English, no translation needed
        return {
            "success": True,
            "processed_text": text,
            "original_text": text,
            "detected_language": "en",
            "was_translated": False
        }
    
    def format_response(self, response_text: str) -> Dict[str, Any]:
        """
        Format a response according to the user's preferred language.
        
        Args:
            response_text: Response text in English
            
        Returns:
            Dictionary with formatted response
        """
        # If preferred language is English, no translation needed
        if self.current_language == "en":
            return {
                "success": True,
                "formatted_text": response_text,
                "original_text": response_text,
                "target_language": "en",
                "was_translated": False
            }
        
        # Translate from English to preferred language
        translation_result = self.translate_from_english(response_text, self.current_language)
        
        if not translation_result["success"]:
            return {
                "success": False,
                "message": "Failed to translate response",
                "original_text": response_text
            }
        
        return {
            "success": True,
            "formatted_text": translation_result["translated_text"],
            "original_text": response_text,
            "target_language": self.current_language,
            "was_translated": True
        }