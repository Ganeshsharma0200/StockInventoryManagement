"""
Visual diff module for AI Desktop Assistant.
Shows what will change before executing actions (like Git diffs).
"""
import logging
import time
import os
import json
import tempfile
from typing import Dict, Any, List, Optional, Tuple, Union
from PIL import Image, ImageDraw, ImageFont, ImageChops
import pyautogui
from openai import OpenAI

# Set up logging
logging.basicConfig(level=logging.INFO, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class VisualDiffModule:
    """Module for creating and displaying visual diffs of actions."""
    
    def __init__(self, api_key: str, memory_module, vision_module):
        """
        Initialize the visual diff module.
        
        Args:
            api_key: OpenAI API key
            memory_module: Memory module instance
            vision_module: Vision module instance
        """
        self.openai_client = OpenAI(api_key=api_key)
        self.memory_module = memory_module
        self.vision_module = vision_module
        
        # Load settings from memory
        self.enabled = memory_module.get_preference("visual_diff_enabled", True)
        self.preview_timeout = memory_module.get_preference("visual_diff_timeout", 5)  # seconds
        
        # Temporary directory for diff images
        self.temp_dir = tempfile.gettempdir()
        
        # Try to load a font for annotations
        self.font = None
        try:
            # Use a common font that should be available on most systems
            font_path = None
            if os.name == 'nt':  # Windows
                font_path = "C:\\Windows\\Fonts\\Arial.ttf"
            elif os.name == 'posix':  # Linux/Mac
                common_fonts = [
                    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",  # Linux
                    "/System/Library/Fonts/Helvetica.ttc",  # macOS
                    "/Library/Fonts/Arial.ttf"  # macOS alternative
                ]
                for path in common_fonts:
                    if os.path.exists(path):
                        font_path = path
                        break
            
            if font_path and os.path.exists(font_path):
                self.font = ImageFont.truetype(font_path, 14)
            else:
                # Fallback to default font
                self.font = ImageFont.load_default()
        except Exception as e:
            logger.warning(f"Could not load font for diff annotations: {str(e)}")
            self.font = ImageFont.load_default()
        
        logger.info("Visual diff module initialized")
        logger.info(f"Visual diff enabled: {self.enabled}")
    
    def preview_action(self, action_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Create a visual preview of what will change after an action.
        
        Args:
            action_data: Data about the action to preview
            
        Returns:
            Dictionary with preview results
        """
        if not self.enabled:
            return {
                "success": True,
                "message": "Visual diff preview disabled",
                "preview_available": False
            }
        
        # Take a screenshot before simulating the action
        before_screenshot = self.vision_module.take_screenshot()
        
        # Generate text description of the expected changes
        description = self._generate_action_description(action_data)
        
        # For certain action types, try to generate a visual prediction
        action_type = action_data.get("action_type")
        command = action_data.get("command")
        parameters = action_data.get("parameters", {})
        
        visual_prediction = None
        highlight_regions = []
        
        if action_type == "automation":
            # For automation actions, predict changes based on command
            if command in ["click", "double_click", "right_click"]:
                # Highlight the click area
                x = parameters.get("x")
                y = parameters.get("y")
                
                if x is not None and y is not None:
                    highlight_regions.append({
                        "type": "click",
                        "x": x,
                        "y": y,
                        "radius": 20
                    })
            
            elif command == "type_text":
                # Predict text appearance
                text = parameters.get("text", "")
                if text:
                    active_window_info = self.vision_module.identify_active_window(before_screenshot)
                    if active_window_info.get("success", False):
                        window_name = active_window_info.get("window_name", "Unknown window")
                        highlight_regions.append({
                            "type": "text_input",
                            "text": text,
                            "window": window_name
                        })
            
            elif command == "press_key":
                # Highlight keyboard action
                key = parameters.get("key")
                keys = parameters.get("keys", [])
                
                key_str = key if key else " + ".join(keys) if keys else "unknown key"
                highlight_regions.append({
                    "type": "keyboard",
                    "keys": key_str
                })
        
        elif action_type == "system":
            if command == "open_app":
                # Predict app opening
                app_name = parameters.get("app_name", "")
                if app_name:
                    highlight_regions.append({
                        "type": "app_launch",
                        "app_name": app_name
                    })
        
        # Create a visual prediction by annotating the screenshot
        annotated_image = self._annotate_screenshot(before_screenshot.copy(), highlight_regions, description)
        
        # Save the preview image
        preview_path = os.path.join(self.temp_dir, f"diff_preview_{int(time.time())}.png")
        annotated_image.save(preview_path)
        
        logger.info(f"Created visual diff preview for action: {action_data.get('description', 'Unknown action')}")
        
        return {
            "success": True,
            "message": "Visual diff preview created",
            "preview_available": True,
            "preview_path": preview_path,
            "description": description,
            "highlight_regions": highlight_regions
        }
    
    def compare_before_after(self, before_image: Image.Image, after_image: Image.Image, 
                           action_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Compare before and after screenshots to highlight what changed.
        
        Args:
            before_image: Screenshot before action
            after_image: Screenshot after action
            action_data: Data about the action that was performed
            
        Returns:
            Dictionary with comparison results
        """
        if not self.enabled:
            return {
                "success": True,
                "message": "Visual diff comparison disabled",
                "diff_available": False
            }
        
        # Ensure images are the same size
        if before_image.size != after_image.size:
            # Resize to match
            after_image = after_image.resize(before_image.size)
        
        # Convert to same mode
        if before_image.mode != after_image.mode:
            if before_image.mode == 'RGBA':
                after_image = after_image.convert('RGBA')
            else:
                before_image = before_image.convert('RGB')
                after_image = after_image.convert('RGB')
        
        try:
            # Find the difference between images
            diff_image = ImageChops.difference(before_image, after_image)
            
            # Enhance difference for visibility
            diff_image = diff_image.point(lambda p: p * 3)
            
            # Find regions with significant changes
            changed_regions = self._identify_changed_regions(diff_image)
            
            # Create split view with before/after and highlighted changes
            comparison_image = self._create_comparison_view(before_image, after_image, diff_image, changed_regions)
            
            # Generate explanation of changes
            changes_explanation = self._explain_changes(before_image, after_image, changed_regions, action_data)
            
            # Save the comparison image
            comparison_path = os.path.join(self.temp_dir, f"diff_comparison_{int(time.time())}.png")
            comparison_image.save(comparison_path)
            
            logger.info(f"Created visual diff comparison for action: {action_data.get('description', 'Unknown action')}")
            
            return {
                "success": True,
                "message": "Visual diff comparison created",
                "diff_available": True,
                "comparison_path": comparison_path,
                "changes_explanation": changes_explanation,
                "changed_regions": changed_regions
            }
        
        except Exception as e:
            logger.error(f"Error creating visual diff comparison: {str(e)}")
            return {
                "success": False,
                "message": f"Error creating visual diff comparison: {str(e)}"
            }
    
    def _generate_action_description(self, action_data: Dict[str, Any]) -> str:
        """
        Generate a text description of the expected action and changes.
        
        Args:
            action_data: Data about the action
            
        Returns:
            Text description
        """
        action_type = action_data.get("action_type", "unknown")
        command = action_data.get("command", "unknown")
        parameters = action_data.get("parameters", {})
        provided_description = action_data.get("description", "")
        
        if provided_description:
            return provided_description
        
        # Generate description based on action type and command
        if action_type == "automation":
            if command == "click":
                x = parameters.get("x", "?")
                y = parameters.get("y", "?")
                return f"Click at position ({x}, {y})"
            elif command == "double_click":
                x = parameters.get("x", "?")
                y = parameters.get("y", "?")
                return f"Double-click at position ({x}, {y})"
            elif command == "right_click":
                x = parameters.get("x", "?")
                y = parameters.get("y", "?")
                return f"Right-click at position ({x}, {y})"
            elif command == "type_text":
                text = parameters.get("text", "")
                return f"Type text: \"{text}\""
            elif command == "press_key":
                key = parameters.get("key", "")
                keys = parameters.get("keys", [])
                if key:
                    return f"Press key: {key}"
                elif keys:
                    return f"Press keys: {' + '.join(keys)}"
        
        elif action_type == "system":
            if command == "open_app":
                app_name = parameters.get("app_name", "")
                return f"Open application: {app_name}"
            elif command == "close_app":
                app_name = parameters.get("app_name", "")
                return f"Close application: {app_name}"
        
        # Fallback to generic description
        return f"{action_type.capitalize()}: {command}"
    
    def _annotate_screenshot(self, image: Image.Image, highlight_regions: List[Dict[str, Any]], 
                           description: str) -> Image.Image:
        """
        Annotate a screenshot with highlights and descriptions.
        
        Args:
            image: Screenshot image
            highlight_regions: Regions to highlight
            description: Text description
            
        Returns:
            Annotated image
        """
        draw = ImageDraw.Draw(image)
        
        # Add title at the top
        title = "Action Preview: " + description
        title_x = 10
        title_y = 10
        
        # Add white background behind title for readability
        if self.font:
            title_width, title_height = draw.textbbox((0, 0), title, font=self.font)[2:]
            draw.rectangle(
                [(title_x - 5, title_y - 5), (title_x + title_width + 5, title_y + title_height + 5)],
                fill=(0, 0, 0, 180)
            )
            draw.text((title_x, title_y), title, fill=(255, 255, 255), font=self.font)
        else:
            draw.text((title_x, title_y), title, fill=(255, 255, 255))
        
        # Add annotations for each region
        for region in highlight_regions:
            region_type = region.get("type", "")
            
            if region_type == "click":
                # Draw a circle at click position
                x = region.get("x", 0)
                y = region.get("y", 0)
                radius = region.get("radius", 20)
                
                # Outer circle
                draw.ellipse(
                    [(x - radius, y - radius), (x + radius, y + radius)],
                    outline=(255, 50, 50, 180),
                    width=3
                )
                
                # Inner circle
                draw.ellipse(
                    [(x - 5, y - 5), (x + 5, y + 5)],
                    fill=(255, 50, 50, 180)
                )
                
                # Label
                label = "Click Here"
                label_x = x + radius + 5
                label_y = y - 10
                
                # Background for label
                if self.font:
                    label_width, label_height = draw.textbbox((0, 0), label, font=self.font)[2:]
                    draw.rectangle(
                        [(label_x - 2, label_y - 2), (label_x + label_width + 2, label_y + label_height + 2)],
                        fill=(0, 0, 0, 180)
                    )
                    draw.text((label_x, label_y), label, fill=(255, 255, 255), font=self.font)
                else:
                    draw.text((label_x, label_y), label, fill=(255, 255, 255))
            
            elif region_type == "text_input":
                # Show text that will be typed
                text = region.get("text", "")
                window = region.get("window", "")
                
                # Add annotation at the bottom of the screen
                label = f"Text to be typed in {window}: \"{text}\""
                label_x = 10
                label_y = image.height - 30
                
                # Background for label
                if self.font:
                    label_width, label_height = draw.textbbox((0, 0), label, font=self.font)[2:]
                    draw.rectangle(
                        [(label_x - 2, label_y - 2), (label_x + label_width + 2, label_y + label_height + 2)],
                        fill=(0, 0, 0, 180)
                    )
                    draw.text((label_x, label_y), label, fill=(255, 255, 255), font=self.font)
                else:
                    draw.text((label_x, label_y), label, fill=(255, 255, 255))
            
            elif region_type == "keyboard":
                # Show keyboard action
                keys = region.get("keys", "")
                
                # Add annotation at the bottom of the screen
                label = f"Keyboard: {keys}"
                label_x = 10
                label_y = image.height - 60
                
                # Background for label
                if self.font:
                    label_width, label_height = draw.textbbox((0, 0), label, font=self.font)[2:]
                    draw.rectangle(
                        [(label_x - 2, label_y - 2), (label_x + label_width + 2, label_y + label_height + 2)],
                        fill=(0, 0, 0, 180)
                    )
                    draw.text((label_x, label_y), label, fill=(255, 255, 255), font=self.font)
                else:
                    draw.text((label_x, label_y), label, fill=(255, 255, 255))
            
            elif region_type == "app_launch":
                # Show app launch info
                app_name = region.get("app_name", "")
                
                # Add annotation at center of the screen
                label = f"Will launch: {app_name}"
                label_x = image.width // 2 - 100
                label_y = image.height // 2 - 10
                
                # Background with app icon style
                if self.font:
                    label_width, label_height = draw.textbbox((0, 0), label, font=self.font)[2:]
                    # Draw rounded rectangle (simulated with multiple rects)
                    rect_x1 = label_x - 10
                    rect_y1 = label_y - 10
                    rect_x2 = label_x + label_width + 10
                    rect_y2 = label_y + label_height + 10
                    
                    # Main rectangle
                    draw.rectangle(
                        [(rect_x1, rect_y1), (rect_x2, rect_y2)],
                        fill=(50, 120, 200, 200),
                        outline=(255, 255, 255, 180),
                        width=2
                    )
                    
                    # App icon (simplified)
                    icon_size = 24
                    icon_x = rect_x1 - icon_size - 5
                    icon_y = rect_y1 + (rect_y2 - rect_y1 - icon_size) // 2
                    draw.rectangle(
                        [(icon_x, icon_y), (icon_x + icon_size, icon_y + icon_size)],
                        fill=(50, 120, 200, 200),
                        outline=(255, 255, 255, 180),
                        width=2
                    )
                    
                    draw.text((label_x, label_y), label, fill=(255, 255, 255), font=self.font)
                else:
                    draw.text((label_x, label_y), label, fill=(255, 255, 255))
        
        return image
    
    def _identify_changed_regions(self, diff_image: Image.Image) -> List[Dict[str, Any]]:
        """
        Identify regions with significant changes in the diff image.
        
        Args:
            diff_image: Difference image
            
        Returns:
            List of changed regions
        """
        # Convert to grayscale
        if diff_image.mode != 'L':
            diff_gray = diff_image.convert('L')
        else:
            diff_gray = diff_image
        
        # Simple threshold to identify changed pixels
        threshold = 30  # Adjust as needed
        width, height = diff_gray.size
        changed_regions = []
        
        # Scan the image in blocks to find changes
        block_size = 20
        for y in range(0, height, block_size):
            for x in range(0, width, block_size):
                # Get the block
                block = diff_gray.crop((x, y, min(x + block_size, width), min(y + block_size, height)))
                
                # Calculate the average pixel value in the block
                total = 0
                count = 0
                for py in range(block.height):
                    for px in range(block.width):
                        total += block.getpixel((px, py))
                        count += 1
                
                avg = total / count if count > 0 else 0
                
                # If the average is above threshold, mark as changed
                if avg > threshold:
                    changed_regions.append({
                        "x": x,
                        "y": y,
                        "width": min(block_size, width - x),
                        "height": min(block_size, height - y),
                        "intensity": avg / 255.0  # Normalized intensity (0-1)
                    })
        
        # Merge adjacent regions
        merged_regions = self._merge_adjacent_regions(changed_regions)
        
        return merged_regions
    
    def _merge_adjacent_regions(self, regions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Merge adjacent changed regions into larger regions.
        
        Args:
            regions: List of small changed regions
            
        Returns:
            List of merged regions
        """
        if not regions:
            return []
        
        # Sort by position (top to bottom, left to right)
        sorted_regions = sorted(regions, key=lambda r: (r["y"], r["x"]))
        
        merged = []
        current = sorted_regions[0].copy()
        
        for i in range(1, len(sorted_regions)):
            region = sorted_regions[i]
            
            # Check if regions are adjacent (with some tolerance)
            tolerance = 5
            adjacent_x = abs((current["x"] + current["width"]) - region["x"]) <= tolerance
            adjacent_y = abs((current["y"] + current["height"]) - region["y"]) <= tolerance
            
            if (adjacent_x and current["y"] == region["y"]) or \
               (adjacent_y and current["x"] == region["x"]):
                # Merge the regions
                x1 = min(current["x"], region["x"])
                y1 = min(current["y"], region["y"])
                x2 = max(current["x"] + current["width"], region["x"] + region["width"])
                y2 = max(current["y"] + current["height"], region["y"] + region["height"])
                
                current.update({
                    "x": x1,
                    "y": y1,
                    "width": x2 - x1,
                    "height": y2 - y1,
                    "intensity": max(current["intensity"], region["intensity"])
                })
            else:
                # Regions not adjacent, add current to merged list and move to next
                merged.append(current)
                current = region.copy()
        
        # Add the last region
        merged.append(current)
        
        # Filter out very small regions
        min_size = 10  # Minimum size in pixels
        filtered = [r for r in merged if r["width"] >= min_size and r["height"] >= min_size]
        
        return filtered
    
    def _create_comparison_view(self, before: Image.Image, after: Image.Image, 
                              diff: Image.Image, changed_regions: List[Dict[str, Any]]) -> Image.Image:
        """
        Create a side-by-side comparison with before, after, and highlighted changes.
        
        Args:
            before: Screenshot before action
            after: Screenshot after action
            diff: Difference image
            changed_regions: List of changed regions
            
        Returns:
            Comparison image
        """
        width, height = before.size
        
        # Create a new image with room for all three views and annotations
        result_width = width * 2 + 20  # 2 images plus spacing
        result_height = height + 60  # Add space for annotations
        result = Image.new('RGB', (result_width, result_height), (30, 30, 30))
        
        # Paste the before image on the left
        result.paste(before, (0, 50))
        
        # Paste the after image on the right
        result.paste(after, (width + 20, 50))
        
        # Draw on the result image
        draw = ImageDraw.Draw(result)
        
        # Add titles for each image
        if self.font:
            draw.text((width // 2 - 50, 10), "Before", fill=(255, 255, 255), font=self.font)
            draw.text((width + 20 + width // 2 - 50, 10), "After", fill=(255, 255, 255), font=self.font)
            
            # Add footer with number of changes
            footer = f"Found {len(changed_regions)} changed regions"
            draw.text((10, height + 50), footer, fill=(200, 200, 200), font=self.font)
        else:
            draw.text((width // 2 - 50, 10), "Before", fill=(255, 255, 255))
            draw.text((width + 20 + width // 2 - 50, 10), "After", fill=(255, 255, 255))
            
            # Add footer with number of changes
            footer = f"Found {len(changed_regions)} changed regions"
            draw.text((10, height + 50), footer, fill=(200, 200, 200))
        
        # Highlight changed regions
        for i, region in enumerate(changed_regions):
            x, y = region["x"], region["y"]
            w, h = region["width"], region["height"]
            intensity = region["intensity"]
            
            # Color based on intensity
            color = (
                int(255 * min(1.0, intensity * 2)),  # More red for bigger changes
                int(255 * min(1.0, (1 - intensity) * 2)),  # Less green for bigger changes
                50
            )
            
            # Draw rectangle on before image
            draw.rectangle(
                [(x, y + 50), (x + w, y + h + 50)],
                outline=color,
                width=2
            )
            
            # Draw rectangle on after image
            draw.rectangle(
                [(x + width + 20, y + 50), (x + w + width + 20, y + h + 50)],
                outline=color,
                width=2
            )
            
            # Add number label
            if self.font:
                draw.text(
                    (x + 3, y + 3 + 50),
                    str(i + 1),
                    fill=(255, 255, 255),
                    font=self.font
                )
                draw.text(
                    (x + width + 23, y + 3 + 50),
                    str(i + 1),
                    fill=(255, 255, 255),
                    font=self.font
                )
            else:
                draw.text((x + 3, y + 3 + 50), str(i + 1), fill=(255, 255, 255))
                draw.text((x + width + 23, y + 3 + 50), str(i + 1), fill=(255, 255, 255))
        
        return result
    
    def _explain_changes(self, before: Image.Image, after: Image.Image, 
                       changed_regions: List[Dict[str, Any]], action_data: Dict[str, Any]) -> str:
        """
        Generate an explanation of what changed in the images.
        
        Args:
            before: Before image
            after: After image
            changed_regions: List of changed regions
            action_data: Data about the action performed
            
        Returns:
            Text explanation of changes
        """
        if not changed_regions:
            return "No significant visual changes detected."
        
        # For simple cases, generate explanation based on action data
        action_type = action_data.get("action_type")
        command = action_data.get("command")
        description = action_data.get("description", "")
        
        # Prepare regions for analysis
        region_count = len(changed_regions)
        region_descriptions = []
        
        for i, region in enumerate(changed_regions):
            region_descriptions.append(
                f"Region {i+1}: At ({region['x']}, {region['y']}), " +
                f"size {region['width']}x{region['height']}, " +
                f"intensity {region['intensity']:.2f}"
            )
        
        # Simple explanation based on action type
        if action_type == "automation":
            if command == "click" or command == "double_click" or command == "right_click":
                return f"Changed area shows the result of the {command} action. {region_count} changed regions detected."
            elif command == "type_text":
                return f"Changed area shows the text input. {region_count} changed regions detected, likely showing the added text."
            elif command == "press_key":
                return f"Changed area shows the result of the key press. {region_count} changed regions detected."
        
        elif action_type == "system":
            if command == "open_app":
                return f"Changed areas show the newly opened application window. {region_count} changed regions detected."
        
        # For more complex cases, use the provided description
        if description:
            return f"{description} resulted in {region_count} changed regions."
        
        # Generic fallback
        return f"Action performed: {action_type} - {command}. Detected {region_count} changed regions."
    
    def set_enabled(self, enabled: bool) -> Dict[str, Any]:
        """
        Enable or disable visual diff preview.
        
        Args:
            enabled: True to enable, False to disable
            
        Returns:
            Dictionary with result
        """
        self.enabled = bool(enabled)
        
        # Save to memory
        self.memory_module.set_preference("visual_diff_enabled", self.enabled)
        
        logger.info(f"Visual diff enabled: {self.enabled}")
        
        return {
            "success": True,
            "message": f"Visual diff preview {'enabled' if enabled else 'disabled'}",
            "enabled": self.enabled
        }
    
    def set_preview_timeout(self, timeout: int) -> Dict[str, Any]:
        """
        Set the preview timeout in seconds.
        
        Args:
            timeout: Timeout in seconds
            
        Returns:
            Dictionary with result
        """
        if not isinstance(timeout, (int, float)) or timeout < 1:
            return {
                "success": False,
                "message": "Timeout must be a positive number"
            }
        
        self.preview_timeout = int(timeout)
        
        # Save to memory
        self.memory_module.set_preference("visual_diff_timeout", self.preview_timeout)
        
        logger.info(f"Visual diff timeout set to {self.preview_timeout} seconds")
        
        return {
            "success": True,
            "message": f"Visual diff timeout set to {self.preview_timeout} seconds",
            "timeout": self.preview_timeout
        }