import json
import random
from faker import Faker

fake = Faker()

# --- Config ---
num_samples = 100000  # Total training examples
output_file = "3d_dataset_advanced_safe.json"

# --- Categories ---
objects = ["dragon", "tree", "robot", "castle", "car", "house", "lamp", "chair", "monster", "spaceship"]
materials = ["metal", "wood", "stone", "glass", "plastic", "clay", "fabric", "leather"]
colors = ["red", "blue", "green", "yellow", "purple", "orange", "white", "black", "gold", "silver"]
poses = ["flying", "sitting", "standing", "walking", "jumping", "lying", "crouching"]
angles = ["front", "side", "top", "isometric", "back", "45_degree"]
scales = ["tiny", "small", "medium", "large", "giant"]
scale_factor_range = (0.5, 5.0)
lights = ["bright", "dim", "neon", "sunset", "spotlight", "shadowed"]
backgrounds = ["mountain", "forest", "city", "space", "desert", "ocean", "cave"]
emotions = ["angry", "happy", "sad", "scared", "excited", "calm"]
accessories = ["with wings", "with horns", "with sword", "with shield", "with cape", "with helmet", "with staff"]
weathers = ["sunny", "rainy", "foggy", "snowy", "stormy"]
times_of_day = ["morning", "noon", "evening", "night"]
textures = ["striped", "spotted", "smooth", "rough", "shiny", "matte"]
actions = ["running", "attacking", "defending", "dancing", "sleeping"]
effects = ["glowing", "smoking", "sparkling", "floating", "transparent"]

dataset = []

for i in range(num_samples):
    obj = random.choice(objects)
    material = random.choice(materials)
    color = random.choice(colors)
    pose = random.choice(poses)
    angle = random.choice(angles)
    scale = random.choice(scales)
    scale_factor = round(random.uniform(*scale_factor_range), 2)
    light = random.choice(lights)
    background = random.choice(backgrounds)
    emotion = random.choice(emotions)
    accessory = random.choice(accessories)
    weather = random.choice(weathers)
    time_of_day = random.choice(times_of_day)
    texture = random.choice(textures)
    action = random.choice(actions)
    effect = random.choice(effects)

    # Safe unique name (avoids Faker unique issues)
    name = f"{obj}_{i}_{random.randint(1000,9999)}"

    # Generate detailed prompt
    prompt = (f"A {color} {texture} {material} {obj} {pose} {action} from {angle} angle, "
              f"{scale} in size (scale factor {scale_factor}), {light} lighting, "
              f"{weather} weather, {time_of_day}, in {background} background, "
              f"{emotion} expression, {accessory}, {effect} effect")

    sample = {
        "id": i,
        "name": name,
        "object": obj,
        "material": material,
        "color": color,
        "pose": pose,
        "action": action,
        "angle": angle,
        "scale": scale,
        "scale_factor": scale_factor,
        "lighting": light,
        "weather": weather,
        "time_of_day": time_of_day,
        "background": background,
        "emotion": emotion,
        "accessory": accessory,
        "texture": texture,
        "effect": effect,
        "prompt": prompt
    }

    dataset.append(sample)

# Save to JSON
with open(output_file, "w") as f:
    json.dump(dataset, f, indent=4)

print(f"✅ {num_samples} advanced samples generated and saved to {output_file}")
