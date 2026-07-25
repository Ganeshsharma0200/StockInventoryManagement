"""
Build script for creating a Windows executable for the AI Desktop Assistant.
This script uses PyInstaller to create a standalone executable file.
"""
import os
import sys
import subprocess
import shutil
import argparse
from PIL import Image, ImageDraw, ImageFont

def create_icon():
    """Create an icon file for the application."""
    print("Creating application icon...")
    
    try:
        # Create a 256x256 icon
        icon_size = 256
        background_color = (74, 144, 226)  # Blue color #4A90E2
        
        # Create a base image with transparent background
        icon = Image.new('RGBA', (icon_size, icon_size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(icon)
        
        # Draw a circle for the background
        margin = 10
        draw.ellipse(
            [margin, margin, icon_size - margin, icon_size - margin],
            fill=background_color
        )
        
        # Draw a "V" shape in white
        try:
            # Try to load a font
            font_path = None
            
            # Check common font locations
            common_fonts = [
                "C:\\Windows\\Fonts\\Arial.ttf",
                "C:\\Windows\\Fonts\\ariblk.ttf",  # Arial Black
                "C:\\Windows\\Fonts\\segoeui.ttf"  # Segoe UI
            ]
            
            for path in common_fonts:
                if os.path.exists(path):
                    font_path = path
                    break
            
            if font_path:
                font_size = icon_size // 2
                font = ImageFont.truetype(font_path, font_size)
                
                # Calculate text position to center it
                text = "V"
                text_width = font.getbbox(text)[2]
                text_height = font.getbbox(text)[3]
                text_x = (icon_size - text_width) // 2
                text_y = (icon_size - text_height) // 2 - 10  # Slight adjustment for visual centering
                
                # Draw the text
                draw.text((text_x, text_y), text, fill=(255, 255, 255), font=font)
            else:
                # Fallback to drawing a "V" shape manually
                v_width = icon_size // 2
                v_height = icon_size // 2
                v_top = (icon_size - v_height) // 2
                v_left = (icon_size - v_width) // 2
                
                # Draw a "V" shape using lines
                points = [
                    (v_left, v_top),  # Top left
                    (v_left + v_width // 2, v_top + v_height),  # Bottom middle
                    (v_left + v_width, v_top)  # Top right
                ]
                
                # Draw thick lines for the "V"
                for i in range(5):  # Draw multiple lines for thickness
                    offset = i - 2
                    adjusted_points = [
                        (p[0] + offset, p[1] + offset) for p in points
                    ]
                    draw.line(adjusted_points, fill=(255, 255, 255), width=5)
        
        except Exception as e:
            print(f"Error creating text for icon: {str(e)}")
            # Draw a simple circle as fallback
            draw.ellipse(
                [margin + 20, margin + 20, icon_size - margin - 20, icon_size - margin - 20],
                fill=(255, 255, 255)
            )
        
        # Save as .ico file
        icon_path = "vy_icon.png"
        icon.save(icon_path, format="PNG")
        print(f"Icon created: {icon_path}")
        
        return icon_path
    
    except Exception as e:
        print(f"Error creating icon: {str(e)}")
        return None

def install_dependencies():
    """Install required dependencies for building."""
    print("Installing build dependencies...")
    
    try:
        # Install PyInstaller
        subprocess.check_call(
            [sys.executable, "-m", "pip", "install", "pyinstaller"]
        )
        
        # Install other dependencies
        dependencies = [
            "openai",
            "pillow",
            "pyautogui",
            "keyboard",
            "pywin32",
            "pystray",
            "win10toast"
        ]
        
        for dep in dependencies:
            print(f"Installing {dep}...")
            try:
                subprocess.check_call(
                    [sys.executable, "-m", "pip", "install", dep]
                )
            except Exception as e:
                print(f"Warning: Failed to install {dep}: {str(e)}")
        
        print("Dependencies installed successfully")
        return True
    
    except Exception as e:
        print(f"Error installing dependencies: {str(e)}")
        return False

def build_executable(icon_path=None, onefile=True, console=False):
    """Build the executable using PyInstaller."""
    print("Building executable with PyInstaller...")
    
    try:
        # Base command
        cmd = [
            sys.executable,
            "-m",
            "PyInstaller",
            "windows_assistant.py",
            "--name",
            "Vy_AI_Assistant",
        ]
        
        # Add icon if available
        if icon_path:
            cmd.extend(["--icon", icon_path])
        
        # Add other options
        if onefile:
            cmd.append("--onefile")
        
        if not console:
            cmd.append("--noconsole")
        
        # Add additional files
        cmd.extend([
            "--add-data",
            "assistant.log;."
        ])
        
        # Run PyInstaller
        subprocess.check_call(cmd)
        
        print("Executable built successfully")
        return True
    
    except Exception as e:
        print(f"Error building executable: {str(e)}")
        return False

def clean_up(icon_path):
    """Clean up temporary files."""
    print("Cleaning up...")
    
    try:
        # Remove the temporary icon file
        if icon_path and os.path.exists(icon_path):
            os.remove(icon_path)
        
        # Remove PyInstaller build directories
        if os.path.exists("build"):
            shutil.rmtree("build")
        
        if os.path.exists("__pycache__"):
            shutil.rmtree("__pycache__")
        
        # Keep the dist directory with the executable
        
        print("Cleanup completed")
        return True
    
    except Exception as e:
        print(f"Error during cleanup: {str(e)}")
        return False

def main():
    """Main function to build the Windows executable."""
    parser = argparse.ArgumentParser(description="Build Windows executable for AI Desktop Assistant")
    parser.add_argument("--console", action="store_true", help="Include console window")
    parser.add_argument("--no-icon", action="store_true", help="Skip icon creation")
    parser.add_argument("--no-deps", action="store_true", help="Skip installing dependencies")
    parser.add_argument("--no-cleanup", action="store_true", help="Skip cleanup after building")
    
    args = parser.parse_args()
    
    print("=== Building Vy AI Desktop Assistant ===")
    
    # Install dependencies if needed
    if not args.no_deps:
        if not install_dependencies():
            print("Failed to install dependencies. Exiting.")
            return False
    
    # Create icon if needed
    icon_path = None
    if not args.no_icon:
        icon_path = create_icon()
    
    # Build the executable
    if not build_executable(icon_path=icon_path, console=args.console):
        print("Failed to build executable. Exiting.")
        return False
    
    # Clean up temporary files if needed
    if not args.no_cleanup and icon_path:
        clean_up(icon_path)
    
    print("\nBuild completed successfully!")
    print("The executable is located in the 'dist' folder.")
    
    return True

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)