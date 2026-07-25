import json
import random

# Step 1: Base components
objects = ["dragon", "tree", "robot", "castle", "car"]
colors = {
    "dragon": ["red", "green", "black"],
    "tree": ["green", "brown", "yellow"],
    "robot": ["silver", "white", "black"],
    "castle": ["stone", "grey", "white"],
    "car": ["neon", "red", "blue"]
}
poses = {
    "dragon": ["flying", "standing"],
    "tree": ["standing"],
    "robot": ["flying", "standing"],
    "castle": ["standing"],
    "car": ["parked", "moving"]
}
scales = {
    "dragon": [1.0, 1.2],
    "tree": [0.5, 0.7],
    "robot": [0.8, 1.0],
    "castle": [1.2, 1.5],
    "car": [0.9, 1.1]
}

# Step 2: Function to generate output
def generate_output(obj):
    color = random.choice(colors[obj])
    pose = random.choice(poses[obj])
    scale = random.choice(scales[obj])
    eye_color = "blue" if obj == "dragon" else None
    return {
        "mesh_type": obj,
        "scale": scale,
        "color": color,
        "eye_color": eye_color,
        "pose": pose,
        "score": round(random.uniform(0.5, 1.0), 2)
    }

# Step 3: Generate instructions dynamically
def generate_instruction(obj):
    color = random.choice(colors[obj])
    desc = f"A {obj} with {color} color"
    if obj == "dragon":
        desc += " and blue eyes"
    return desc

# Step 4: Write large dataset
output_file = "finetune_dataset_large.jsonl"
num_lines = 100000  # 1 lakh lines

with open(output_file, "w") as f:
    for _ in range(num_lines):
        obj = random.choice(objects)
        instr = generate_instruction(obj)
        out_struct = generate_output(obj)
        json_line = {
            "instruction": instr,
            "output": json.dumps(out_struct)
        }
        f.write(json.dumps(json_line) + "\n")

print(f"Large dataset generated: {output_file} with {num_lines} lines")
