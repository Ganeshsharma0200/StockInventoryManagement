"""
Simple web demo for AI Desktop Assistant.
This is a simplified version without GUI dependencies for web demo purposes.
"""
import os
import sys
import logging
import json
from flask import Flask, request, jsonify, render_template, send_file
import openai
from openai import OpenAI

# Set up logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

# Check for OpenAI API key
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    logger.error("OpenAI API key not found. Please set the OPENAI_API_KEY environment variable.")

# Initialize the Flask app
app = Flask(__name__)
openai_client = None

if OPENAI_API_KEY:
    openai_client = OpenAI(api_key=OPENAI_API_KEY)

@app.route('/')
def index():
    """Render the main page of the web interface."""
    api_key_status = "Available" if OPENAI_API_KEY else "Missing"
    
    # List of features to showcase
    features = [
        "Multi-language support",
        "Command ambiguity detection",
        "Custom trigger phrases",
        "Command learning from feedback",
        "Visual diff preview"
    ]
    
    return render_template(
        'index.html',
        api_key_status=api_key_status,
        available_modules=features
    )

@app.route('/process_command', methods=['POST'])
def process_command():
    """Process a command from the web interface."""
    data = request.json
    if not data or 'command' not in data:
        return jsonify({
            "success": False,
            "message": "Missing command parameter"
        })
    
    command = data['command']
    
    if not OPENAI_API_KEY or not openai_client:
        return jsonify({
            "success": False,
            "message": "OpenAI API key not available. Please add it to environment variables."
        })
    
    # Process the command through our pipeline
    try:
        # Mock trigger phrase check (in real implementation this would be handled by trigger_phrases_module)
        if not command.lower().startswith(("hey vy", "vy", "assistant")):
            return jsonify({
                "success": False,
                "message": "Command needs to start with a trigger phrase like 'Hey Vy'",
                "trigger_required": True,
                "available_triggers": ["Hey Vy", "Vy", "Assistant"]
            })
        
        # Extract command without trigger phrase
        for trigger in ["hey vy", "vy", "assistant"]:
            if command.lower().startswith(trigger):
                command = command[len(trigger):].strip()
                break
        
        # Handle empty command after trigger
        if not command:
            return jsonify({
                "success": False,
                "message": "Please provide a command after the trigger phrase"
            })
        
        # Use OpenAI to process the command
        # In real implementation, this would be much more sophisticated with
        # modules for language detection, ambiguity resolution, etc.
        
        prompt = f"""
        You are Vy, an AI desktop assistant that can understand natural language commands.
        The user has asked you to: "{command}"
        
        Analyze this request and respond as if you were able to perform desktop automation tasks.
        If the command seems ambiguous, indicate that you'd need clarification.
        
        Remember to be helpful and informative in your response.
        Explain what actions you would take to complete this request on a Windows desktop.
        """
        
        response = openai_client.chat.completions.create(
            model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024
            messages=[
                {"role": "system", "content": "You are Vy, an AI desktop assistant that can interact with Windows applications."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=500
        )
        
        response_message = response.choices[0].message.content
        
        # Demonstrate ambiguity detection for certain keywords
        ambiguous_terms = ["it", "that", "this", "there", "something", "somewhere"]
        needs_clarification = any(term in command.lower().split() for term in ambiguous_terms)
        
        if needs_clarification:
            return jsonify({
                "success": True,
                "needs_clarification": True,
                "clarification_id": "demo_clarification",
                "clarification_question": "I'm not sure what you're referring to. Could you be more specific?",
                "clarification_options": ["Did you mean...", "Or perhaps..."],
                "detected_language": "en",
                "original_command": command
            })
            
        # Return the result
        return jsonify({
            "success": True,
            "message": response_message,
            "command": command,
            "original_command": command,
            "detected_language": "en",
            "was_translated": False
        })
    
    except Exception as e:
        logger.error(f"Error processing command: {str(e)}")
        return jsonify({
            "success": False,
            "message": f"Error processing command: {str(e)}"
        })

@app.route('/process_clarification', methods=['POST'])
def process_clarification():
    """Process a user's response to a clarification question."""
    data = request.json
    if not data or 'clarification_id' not in data or 'response' not in data:
        return jsonify({
            "success": False,
            "message": "Missing required parameters"
        })
    
    clarification_id = data['clarification_id']
    response = data['response']
    
    # This is a simplified demo version
    return jsonify({
        "success": True,
        "ambiguity_resolved": True,
        "resolved_command": response,
        "explanation": "Thanks for clarifying!",
        "original_clarification_id": clarification_id
    })

@app.route('/record_feedback', methods=['POST'])
def record_feedback():
    """Record user feedback about a command execution."""
    data = request.json
    if not data or 'feedback_type' not in data:
        return jsonify({
            "success": False,
            "message": "Missing feedback type parameter"
        })
    
    # In a real implementation, this would store the feedback
    # For demo purposes, we just acknowledge it
    return jsonify({
        "success": True,
        "message": "Thank you for your feedback! In a full implementation, this would be used to improve future interactions.",
        "feedback_stored": True
    })

@app.route('/get_history', methods=['GET'])
def get_history():
    """Get command history."""
    # Mock history for demo purposes
    history = [
        {
            "timestamp": "2025-05-08 10:30:45",
            "command": "Hey Vy, what's the weather like today?",
            "success": True,
            "result_summary": "I would check the weather for your location. In the full implementation, I could show you the current weather conditions and forecast."
        },
        {
            "timestamp": "2025-05-08 10:32:15",
            "command": "Hey Vy, open Notepad",
            "success": True,
            "result_summary": "I would open Notepad application for you. In the full implementation, I would use system commands to launch the app."
        }
    ]
    
    return jsonify({
        "success": True,
        "history": history,
        "count": len(history)
    })

@app.route('/get_preferences', methods=['GET'])
def get_preferences():
    """Get user preferences."""
    # Mock preferences for demo purposes
    preferences = {
        'language': {
            "success": True,
            "language_code": "en",
            "language_name": "English",
            "native_name": "English"
        },
        'trigger_phrases': {
            "success": True,
            "trigger_phrases": ["Hey Vy", "Vy", "Assistant"],
            "default_trigger": "Hey Vy",
            "is_active": True
        },
        'ambiguity_threshold': {
            "success": True,
            "threshold": 0.5
        },
        'visual_diff_enabled': True,
        'visual_diff_timeout': 5,
        'feedback_learning_enabled': True,
        'min_correction_threshold': 2
    }
    
    return jsonify({
        "success": True,
        "preferences": preferences
    })

@app.route('/set_preference', methods=['POST'])
def set_preference():
    """Set a user preference."""
    data = request.json
    if not data or 'preference_type' not in data or 'preference_value' not in data:
        return jsonify({
            "success": False,
            "message": "Missing required parameters"
        })
    
    preference_type = data['preference_type']
    preference_value = data['preference_value']
    
    # For demo purposes, we just acknowledge the setting
    return jsonify({
        "success": True,
        "message": f"Preference {preference_type} set to {preference_value}",
        "preference_type": preference_type,
        "preference_value": preference_value
    })

@app.route('/get_supported_languages', methods=['GET'])
def get_supported_languages():
    """Get the list of supported languages."""
    # Mock list of supported languages
    languages = [
        {"code": "en", "name": "English", "native_name": "English"},
        {"code": "es", "name": "Spanish", "native_name": "Español"},
        {"code": "fr", "name": "French", "native_name": "Français"},
        {"code": "de", "name": "German", "native_name": "Deutsch"},
        {"code": "zh", "name": "Chinese", "native_name": "中文"},
        {"code": "ja", "name": "Japanese", "native_name": "日本語"},
        {"code": "ko", "name": "Korean", "native_name": "한국어"},
        {"code": "ru", "name": "Russian", "native_name": "Русский"},
        {"code": "ar", "name": "Arabic", "native_name": "العربية"}
    ]
    
    return jsonify({
        "success": True,
        "languages": languages,
        "count": len(languages)
    })

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port)