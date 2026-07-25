"""
Web interface for AI Desktop Assistant.
Provides a web-based interface for interacting with the assistant.
"""
import os
import sys
import logging
import json
import traceback
import base64
from io import BytesIO
from typing import Dict, Any, List, Optional, Union
from flask import Flask, request, jsonify, render_template, send_file
from PIL import Image

# Import our modules
from memory_module import MemoryModule
# Import vision module conditionally to avoid GUI-related errors in headless environments
try:
    from vision_module import VisionModule
    VISION_MODULE_AVAILABLE = True
except ImportError:
    VISION_MODULE_AVAILABLE = False
from scheduler_module import SchedulerModule
from undo_module import UndoModule
from clipboard_module import ClipboardModule
# Import potentially GUI-dependent modules conditionally
try:
    from human_typing import HumanTypingModule
    HUMAN_TYPING_AVAILABLE = True
except ImportError:
    HUMAN_TYPING_AVAILABLE = False

# Import other modules
from multi_step_executor import MultiStepExecutor
from language_module import LanguageModule
from ambiguity_module import AmbiguityModule
from trigger_phrases_module import TriggerPhrasesModule
from feedback_learning_module import FeedbackLearningModule

# Import visual diff module conditionally
try:
    from visual_diff_module import VisualDiffModule
    VISUAL_DIFF_AVAILABLE = True
except ImportError:
    VISUAL_DIFF_AVAILABLE = False

# Import from replit_agent.py if available
try:
    from replit_agent import ReplitAgent
    REPLIT_AGENT_AVAILABLE = True
except ImportError:
    REPLIT_AGENT_AVAILABLE = False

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
    # We'll still continue and show an error in the web interface

# Initialize the Flask app
app = Flask(__name__)

# Global variables for the assistant and modules
memory_module = None
vision_module = None
scheduler_module = None
undo_module = None
clipboard_module = None
human_typing_module = None
multi_step_executor = None
language_module = None
ambiguity_module = None
trigger_phrases_module = None
feedback_learning_module = None
visual_diff_module = None
replit_agent = None

def init_assistant():
    """Initialize the assistant and all modules."""
    global memory_module, vision_module, scheduler_module, undo_module
    global clipboard_module, human_typing_module, multi_step_executor
    global language_module, ambiguity_module, trigger_phrases_module
    global feedback_learning_module, visual_diff_module, replit_agent
    
    try:
        # Initialize modules
        memory_module = MemoryModule()
        
        if OPENAI_API_KEY:
            vision_module = VisionModule(OPENAI_API_KEY)
            
            # Initialize advanced modules (if API key is available)
            language_module = LanguageModule(OPENAI_API_KEY, memory_module)
            ambiguity_module = AmbiguityModule(OPENAI_API_KEY, memory_module)
            feedback_learning_module = FeedbackLearningModule(OPENAI_API_KEY, memory_module)
            
            # Initialize modules that depend on vision_module
            visual_diff_module = VisualDiffModule(OPENAI_API_KEY, memory_module, vision_module)
        else:
            # Create minimal versions without OpenAI functionality
            vision_module = None
            language_module = None
            ambiguity_module = None
            feedback_learning_module = None
            visual_diff_module = None
            
            logger.warning("Some modules disabled due to missing OpenAI API key")
        
        # Initialize modules that don't require OpenAI API
        scheduler_module = SchedulerModule(memory_module)
        undo_module = UndoModule()
        clipboard_module = ClipboardModule(memory_module)
        human_typing_module = HumanTypingModule()
        trigger_phrases_module = TriggerPhrasesModule(memory_module)
        
        # Initialize Replit Agent if available
        if REPLIT_AGENT_AVAILABLE:
            replit_agent = ReplitAgent(OPENAI_API_KEY)
            logger.info("Replit Agent initialized successfully")
        
        logger.info("AI Desktop Assistant modules initialized successfully")
        return True
    
    except Exception as e:
        logger.error(f"Error initializing assistant: {str(e)}")
        traceback.print_exc()
        return False

# Initialize assistant on startup
init_assistant()

@app.route('/')
def index():
    """Render the main page of the web interface."""
    api_key_status = "Available" if OPENAI_API_KEY else "Missing"
    
    available_modules = []
    if memory_module:
        available_modules.append("Memory")
    if vision_module:
        available_modules.append("Vision")
    if scheduler_module:
        available_modules.append("Scheduler")
    if undo_module:
        available_modules.append("Undo")
    if clipboard_module:
        available_modules.append("Clipboard")
    if human_typing_module:
        available_modules.append("Human Typing")
    if language_module:
        available_modules.append("Multi-language")
    if ambiguity_module:
        available_modules.append("Ambiguity Detection")
    if trigger_phrases_module:
        available_modules.append("Trigger Phrases")
    if feedback_learning_module:
        available_modules.append("Feedback Learning")
    if visual_diff_module:
        available_modules.append("Visual Diff")
    if replit_agent:
        available_modules.append("Replit Agent")
    
    return render_template(
        'index.html',
        api_key_status=api_key_status,
        available_modules=available_modules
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
    
    if not OPENAI_API_KEY:
        return jsonify({
            "success": False,
            "message": "OpenAI API key not available. Please add it to environment variables."
        })
    
    # Process the command through our pipeline
    try:
        # First, check for trigger phrases if enabled
        if trigger_phrases_module:
            trigger_result = trigger_phrases_module.check_for_trigger(command)
            
            if trigger_result.get("triggered", False):
                # Command has a valid trigger or triggers are disabled
                command = trigger_result.get("text_without_trigger", command)
            elif trigger_result.get("trigger_required", False):
                # Command needs a trigger but doesn't have one
                return jsonify({
                    "success": False,
                    "message": f"Command needs to start with a trigger phrase like '{trigger_phrases_module.default_trigger}'",
                    "trigger_required": True,
                    "available_triggers": trigger_phrases_module.get_triggers().get("trigger_phrases", [])
                })
        
        # Next, detect language if enabled
        detected_language = "en"
        was_translated = False
        original_command = command
        
        if language_module:
            language_result = language_module.process_command(command)
            
            if language_result.get("success", False):
                command = language_result.get("processed_text", command)
                detected_language = language_result.get("detected_language", "en")
                was_translated = language_result.get("was_translated", False)
        
        # Check for ambiguity if enabled
        needs_clarification = False
        clarification_id = None
        clarification_question = None
        clarification_options = []
        
        if ambiguity_module:
            ambiguity_result = ambiguity_module.check_ambiguity(command)
            
            if ambiguity_result.get("success", False) and ambiguity_result.get("should_clarify", False):
                # Generate clarification question
                clarification_result = ambiguity_module.generate_clarification_question(ambiguity_result)
                
                if clarification_result.get("success", True):
                    needs_clarification = True
                    clarification_id = clarification_result.get("clarification_id")
                    clarification_question = clarification_result.get("question")
                    clarification_options = clarification_result.get("options", [])
                    
                    return jsonify({
                        "success": True,
                        "needs_clarification": True,
                        "clarification_id": clarification_id,
                        "clarification_question": clarification_question,
                        "clarification_options": clarification_options,
                        "detected_language": detected_language,
                        "original_command": original_command
                    })
        
        # Check for learned corrections if enabled
        if feedback_learning_module:
            correction_result = feedback_learning_module.check_for_learned_correction(command)
            
            if correction_result.get("success", False) and correction_result.get("should_correct", False):
                # Use the corrected command
                original_command = command
                command = correction_result.get("corrected_command", command)
        
        # Use Replit Agent if available, otherwise return dummy response
        if replit_agent:
            # Generate visual diff if enabled
            preview_available = False
            preview_path = None
            preview_description = None
            
            if visual_diff_module:
                # Create dummy action data for preview
                action_data = {
                    "action_type": "virtual_action",
                    "command": "process_command",
                    "parameters": {"command": command},
                    "description": f"Process command: {command}"
                }
                
                preview_result = visual_diff_module.preview_action(action_data)
                
                if preview_result.get("success", False) and preview_result.get("preview_available", False):
                    preview_available = True
                    preview_path = preview_result.get("preview_path")
                    preview_description = preview_result.get("description")
            
            # Process the command
            result = replit_agent.process_command(command)
            
            # Format response in the user's language if needed
            response_message = result.get("message", "No response generated")
            
            if language_module and detected_language != "en" and was_translated:
                translation_result = language_module.translate_from_english(response_message, detected_language)
                
                if translation_result.get("success", False):
                    response_message = translation_result.get("translated_text", response_message)
            
            # Return the result
            return jsonify({
                "success": result.get("success", False),
                "message": response_message,
                "command": command,
                "original_command": original_command if was_translated else command,
                "detected_language": detected_language,
                "was_translated": was_translated,
                "preview_available": preview_available,
                "preview_path": preview_path,
                "preview_description": preview_description
            })
        else:
            # No agent available, return dummy response
            return jsonify({
                "success": True,
                "message": "Command processed (demo mode - real functionality not available in web interface)",
                "command": command,
                "original_command": original_command if was_translated else command,
                "detected_language": detected_language,
                "was_translated": was_translated
            })
    
    except Exception as e:
        logger.error(f"Error processing command: {str(e)}")
        traceback.print_exc()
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
    
    # Process the clarification
    if ambiguity_module:
        result = ambiguity_module.process_clarification_response(clarification_id, response)
        
        if result.get("success", False) and result.get("ambiguity_resolved", False):
            # Ambiguity resolved, process the resolved command
            resolved_command = result.get("resolved_command")
            
            # For the web demo, just return the resolved command
            return jsonify({
                "success": True,
                "message": "Ambiguity resolved",
                "explanation": result.get("explanation", "Command clarified based on your response"),
                "original_clarification_id": clarification_id,
                "resolved_command": resolved_command
            })
        else:
            # Could not resolve the ambiguity
            return jsonify({
                "success": False,
                "message": "Could not resolve the ambiguity",
                "explanation": result.get("explanation", "Unable to determine what you want"),
                "original_clarification_id": clarification_id
            })
    else:
        return jsonify({
            "success": False,
            "message": "Ambiguity module not available"
        })

@app.route('/record_feedback', methods=['POST'])
def record_feedback():
    """Record user feedback about a command execution."""
    data = request.json
    if not data or 'command' not in data or 'feedback_type' not in data or 'feedback_text' not in data:
        return jsonify({
            "success": False,
            "message": "Missing required parameters"
        })
    
    command = data['command']
    feedback_type = data['feedback_type']
    feedback_text = data['feedback_text']
    
    # Create a dummy execution result if not provided
    execution_result = data.get('execution_result', {
        "success": True,
        "message": "Command executed"
    })
    
    # Record the feedback
    if feedback_learning_module:
        result = feedback_learning_module.record_feedback(
            command, execution_result, feedback_type, feedback_text
        )
        return jsonify(result)
    else:
        return jsonify({
            "success": False,
            "message": "Feedback learning module not available"
        })

@app.route('/get_history', methods=['GET'])
def get_history():
    """Get command history."""
    limit = request.args.get('limit', default=10, type=int)
    
    if memory_module:
        history = memory_module.get_command_history(limit=limit)
        return jsonify({
            "success": True,
            "history": history,
            "count": len(history)
        })
    else:
        return jsonify({
            "success": False,
            "message": "Memory module not available"
        })

@app.route('/get_preferences', methods=['GET'])
def get_preferences():
    """Get user preferences."""
    if memory_module:
        preferences = {}
        
        # Get language preferences
        if language_module:
            preferences['language'] = language_module.get_preferred_language()
        
        # Get trigger phrase preferences
        if trigger_phrases_module:
            preferences['trigger_phrases'] = trigger_phrases_module.get_triggers()
        
        # Get ambiguity preferences
        if ambiguity_module:
            preferences['ambiguity_threshold'] = ambiguity_module.get_ambiguity_threshold()
        
        # Get visual diff preferences
        if visual_diff_module:
            preferences['visual_diff_enabled'] = memory_module.get_preference("visual_diff_enabled", True)
            preferences['visual_diff_timeout'] = memory_module.get_preference("visual_diff_timeout", 5)
        
        # Get feedback learning preferences
        if feedback_learning_module:
            preferences['feedback_learning_enabled'] = memory_module.get_preference("feedback_learning_enabled", True)
            preferences['min_correction_threshold'] = memory_module.get_preference("min_correction_threshold", 2)
        
        return jsonify({
            "success": True,
            "preferences": preferences
        })
    else:
        return jsonify({
            "success": False,
            "message": "Memory module not available"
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
    
    # Handle different preference types
    if preference_type == "language" and language_module:
        if isinstance(preference_value, str):
            result = language_module.set_preferred_language(preference_value)
            return jsonify(result)
    
    elif preference_type == "trigger_phrase" and trigger_phrases_module:
        if 'action' in data:
            action = data['action']
            
            if action == "add" and isinstance(preference_value, str):
                result = trigger_phrases_module.add_trigger_phrase(preference_value)
                return jsonify(result)
            
            elif action == "remove" and isinstance(preference_value, str):
                result = trigger_phrases_module.remove_trigger_phrase(preference_value)
                return jsonify(result)
            
            elif action == "set_default" and isinstance(preference_value, str):
                result = trigger_phrases_module.set_default_trigger(preference_value)
                return jsonify(result)
            
            elif action == "set_active" and isinstance(preference_value, bool):
                result = trigger_phrases_module.set_active_status(preference_value)
                return jsonify(result)
    
    elif preference_type == "ambiguity_threshold" and ambiguity_module:
        if isinstance(preference_value, (int, float)):
            result = ambiguity_module.set_ambiguity_threshold(float(preference_value))
            return jsonify(result)
    
    elif preference_type == "visual_diff_enabled" and visual_diff_module:
        if isinstance(preference_value, bool):
            result = visual_diff_module.set_enabled(preference_value)
            return jsonify(result)
    
    elif preference_type == "visual_diff_timeout" and visual_diff_module:
        if isinstance(preference_value, (int, float)):
            result = visual_diff_module.set_preview_timeout(int(preference_value))
            return jsonify(result)
    
    elif preference_type == "feedback_learning_enabled" and feedback_learning_module:
        if isinstance(preference_value, bool):
            result = feedback_learning_module.set_learning_enabled(preference_value)
            return jsonify(result)
    
    elif preference_type == "min_correction_threshold" and feedback_learning_module:
        if isinstance(preference_value, int):
            result = feedback_learning_module.set_correction_threshold(preference_value)
            return jsonify(result)
    
    # Generic preference
    elif memory_module:
        memory_module.set_preference(preference_type, preference_value)
        return jsonify({
            "success": True,
            "message": f"Preference {preference_type} set successfully",
            "preference_type": preference_type,
            "preference_value": preference_value
        })
    
    return jsonify({
        "success": False,
        "message": f"Could not set preference {preference_type}"
    })

@app.route('/get_preview_image/<path:filename>', methods=['GET'])
def get_preview_image(filename):
    """Serve a preview image file."""
    if visual_diff_module and hasattr(visual_diff_module, 'temp_dir'):
        file_path = os.path.join(visual_diff_module.temp_dir, filename)
        
        if os.path.exists(file_path):
            return send_file(file_path, mimetype='image/png')
    
    return jsonify({
        "success": False,
        "message": "Preview image not found"
    }), 404

@app.route('/get_supported_languages', methods=['GET'])
def get_supported_languages():
    """Get the list of supported languages."""
    if language_module:
        result = language_module.get_supported_languages()
        return jsonify(result)
    else:
        return jsonify({
            "success": False,
            "message": "Language module not available"
        })

@app.route('/analyze_feedback_trends', methods=['GET'])
def analyze_feedback_trends():
    """Analyze feedback trends."""
    if feedback_learning_module:
        result = feedback_learning_module.analyze_feedback_trends()
        return jsonify(result)
    else:
        return jsonify({
            "success": False,
            "message": "Feedback learning module not available"
        })

@app.route('/clear_corrections', methods=['POST'])
def clear_corrections():
    """Clear all learned corrections."""
    if feedback_learning_module:
        result = feedback_learning_module.clear_corrections()
        return jsonify(result)
    else:
        return jsonify({
            "success": False,
            "message": "Feedback learning module not available"
        })

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port)