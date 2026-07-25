import bpy
import json

# Load JSON
with open("character.json", "r") as f:
    character = json.load(f)

# Reset Blender scene
bpy.ops.wm.read_factory_settings(use_empty=True)

# Add a cube as base (placeholder body)
bpy.ops.mesh.primitive_cube_add(size=2)
obj = bpy.context.active_object
obj.name = "BaseCharacter"

# Scale height according to JSON
obj.scale[2] = character['body']['height'] / 2.0

# Add wings if in JSON
if "wings" in character.get("special_features", []):
    bpy.ops.mesh.primitive_plane_add(size=2, location=(0,2,1))
    wing = bpy.context.active_object
    wing.name = "Wings"

# Save Blender file
bpy.ops.wm.save_as_mainfile(filepath="character.blend")
