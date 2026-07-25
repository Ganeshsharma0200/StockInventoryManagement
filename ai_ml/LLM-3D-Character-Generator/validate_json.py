import json, sys
from jsonschema import validate, ValidationError

SCHEMA_FILE = "character_schema.json"

def validate_file(json_path):
    with open(SCHEMA_FILE, "r") as f:
        schema = json.load(f)
    with open(json_path, "r") as f:
        data = json.load(f)
    try:
        validate(instance=data, schema=schema)
        print("✅ JSON is valid.")
        return True
    except ValidationError as e:
        print("❌ JSON validation error:", e.message)
        print("Context:", e)
        return False

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python validate_json.py character.json")
        sys.exit(2)
    ok = validate_file(sys.argv[1])
    if not ok:
        sys.exit(1)
