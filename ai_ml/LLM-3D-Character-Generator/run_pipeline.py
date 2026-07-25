import subprocess, os
from llm_to_json import generate_character_json   # your LLM generator

# Update this to your Blender 4.2 exe path
BLENDER_PATH = r"C:\Program Files\Blender Foundation\Blender 4.2\blender.exe"

def main():
    prompt = input("Describe your character: ")
    # This must create character.json in same folder
    generate_character_json(prompt)

    # Validate JSON
    print("Validating generated JSON...")
    val = subprocess.run(["python", "validate_json.py", "character.json"])
    if val.returncode != 0:
        print("JSON validation failed. Fix character.json and retry.")
        return

    # Run Blender (script will read character.json and build scene)
    subprocess.run([BLENDER_PATH, "--background", "--python", "blender_script.py"])

    print("✅ Character generated and exported as character.fbx")

if __name__ == "__main__":
    main()
