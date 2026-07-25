import os
import subprocess

# Path to Blender executable (adjust if needed)

  # or "C:/Program Files/Blender Foundation/Blender 4.0/blender.exe"

# Run Blender in background with your script
subprocess.run([
    BLENDER_PATH,
    "--background",
    "--python", "create_character.py"
])
