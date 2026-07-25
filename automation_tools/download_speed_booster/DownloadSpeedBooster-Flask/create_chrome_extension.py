"""
Script to create a Chrome extension package for Evro Download Manager
"""
import os
import sys
import shutil
import zipfile
import argparse

def create_chrome_extension_zip():
    """
    Create a ZIP file of the Chrome extension for easy distribution
    """
    print("Creating Chrome extension package...")
    
    # Define source and destination paths
    source_dir = os.path.join('static', 'chrome_extension')
    output_dir = os.path.join('static')
    output_file = os.path.join(output_dir, 'chrome_extension.zip')
    
    # Check if the source directory exists
    if not os.path.exists(source_dir):
        print(f"Error: Source directory '{source_dir}' does not exist!")
        return False
    
    # Create the ZIP file
    try:
        with zipfile.ZipFile(output_file, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for root, _, files in os.walk(source_dir):
                for file in files:
                    file_path = os.path.join(root, file)
                    arcname = os.path.relpath(file_path, os.path.dirname(source_dir))
                    zipf.write(file_path, arcname)
        
        print(f"Successfully created Chrome extension package at: {output_file}")
        return True
    except Exception as e:
        print(f"Error creating ZIP file: {e}")
        return False

if __name__ == "__main__":
    create_chrome_extension_zip()