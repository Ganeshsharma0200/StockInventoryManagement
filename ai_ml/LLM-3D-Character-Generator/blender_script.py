import bpy, json, os, sys
from mathutils import Matrix

script_dir = os.path.dirname(__file__) if "__file__" in globals() else os.getcwd()
json_path = os.path.join(script_dir, "character.json")
assets_dir = os.path.join(script_dir, "assets")
characters_dir = os.path.join(assets_dir, "characters")
props_dir = os.path.join(assets_dir, "props")
output_fbx = os.path.join(script_dir, "character.fbx")

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def import_fbx(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=path)
    after = set(bpy.data.objects)
    imported = list(after - before)
    return imported

def find_armature(objects):
    for o in objects:
        if o.type == 'ARMATURE':
            return o
    # fallback: search all scene
    for o in bpy.data.objects:
        if o.type == 'ARMATURE':
            return o
    return None

def parent_to_bone(child_obj, arm_obj, bone_name):
    # set parenting by bone
    child_obj.parent = arm_obj
    child_obj.parent_type = 'BONE'
    child_obj.parent_bone = bone_name
    # keep transform: adjust matrix
    child_obj.matrix_parent_inverse = arm_obj.matrix_world.inverted()

def add_fallback_cube(height=2.0):
    bpy.ops.mesh.primitive_cube_add(size=2)
    obj = bpy.context.active_object
    obj.name = "BaseCharacter"
    obj.scale[2] = height / 2.0
    return obj

def main():
    if not os.path.exists(json_path):
        print("❌ character.json not found:", json_path)
        return

    with open(json_path, "r") as f:
        ch = json.load(f)

    clear_scene()

    # Import base character
    char_name = ch.get("character", "").lower()
    char_asset_path = os.path.join(characters_dir, f"{char_name}.fbx")
    char_obj = None
    char_arm = None

    if os.path.exists(char_asset_path):
        print("Importing character asset:", char_asset_path)
        imported = import_fbx(char_asset_path)
        char_arm = find_armature(imported)
        # pick a mesh object as main character object
        meshes = [o for o in imported if o.type == 'MESH']
        char_obj = meshes[0] if meshes else (imported[0] if imported else None)
    else:
        print("No character asset found for", char_name, "- using fallback cube.")
        body = ch.get("body", {})
        height = 2.0
        if isinstance(body, dict):
            height = float(body.get("height", 2.0))
        elif isinstance(body, str):
            if "tall" in body.lower(): height = 3.0
            elif "short" in body.lower(): height = 1.5
        char_obj = add_fallback_cube(height)

    # Import props
    props = ch.get("props", []) or []
    for p in props:
        prop_name = p if isinstance(p, str) else p.get("name")
        prop_path = os.path.join(props_dir, f"{prop_name}.fbx")
        if os.path.exists(prop_path):
            print("Importing prop:", prop_path)
            imported = import_fbx(prop_path)
            # choose mesh
            prop_obj = next((o for o in imported if o.type == 'MESH'), imported[0])
            # attach to right hand bone if possible
            if char_arm:
                # try common bone names
                bone_candidates = ["hand.R","Hand.R","RightHand","right_hand","hand_r","hand"]
                chosen_bone = None
                for b in bone_candidates:
                    if b in char_arm.data.bones:
                        chosen_bone = b
                        break
                if not chosen_bone:
                    # fallback to first bone
                    chosen_bone = char_arm.data.bones[0].name
                print("Parenting prop to bone:", chosen_bone)
                parent_to_bone(prop_obj, char_arm, chosen_bone)
            else:
                # parent to main object
                if char_obj:
                    prop_obj.parent = char_obj
                    prop_obj.matrix_parent_inverse = char_obj.matrix_world.inverted()
        else:
            print("Prop asset not found:", prop_path)

    # (Optional) you can set simple camera & light
    bpy.ops.object.camera_add(location=(0,-6,2), rotation=(1.2,0,0))
    bpy.ops.object.light_add(type='AREA', location=(0,-4,5))

    # Export assembled scene to FBX
    print("FBX export starting... '%s'" % output_fbx)
    bpy.ops.export_scene.fbx(filepath=output_fbx, embed_textures=False, path_mode='AUTO')
    print("export finished.")

if __name__ == "__main__":
    main()
