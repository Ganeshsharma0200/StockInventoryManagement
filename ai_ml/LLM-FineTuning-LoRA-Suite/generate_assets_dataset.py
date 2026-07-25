# save as generate_assets_dataset.py
import uuid, json, random, csv, argparse
from datetime import datetime

ASSET_TYPES = ["3D_model","texture","material","prop","character","environment"]
CATEGORIES = ["weapon","vehicle","foliage","building","creature","furniture","clothing","sci-fi","fantasy","prop"]
TARGET_ENGINES = ["Unity","Unreal","Blender"]
LICENSES = ["CC0","CC-BY","Proprietary"]
USAGE_TAGS = [["player"],["npc"],["prop"],["environment"],["player","vehicle"],["prop","environment"]]
SOURCE_TYPES = ["synthetic","human_written","scraped"]
DOM_COLORS = ["#7b6f5a","#0ea5ff","#8b5a2b","#2f855a","#d69e2e","#a78bfa","#f97316"]

def random_polycount(t):
    if t=="3D_model":
        return random.randint(2000,50000)
    return 0

def random_texture_size(t):
    if t in ("texture","3D_model","material"):
        return random.choice(["1024x1024","2048x2048","4096x4096"])
    return "n/a"

def make_prompt(asset_name, asset_type, category):
    # prompt templates
    base = f"{asset_name}: A {category} {asset_type.replace('_',' ')}. High detail, PBR-ready. "
    details = {
        "weapon":"Chipped edges, realistic wear and tear, suitable for medieval/fantasy games. Provide normal and roughness maps.",
        "vehicle":"Sleek silhouette, aerodynamic, emissive parts, low poly for real-time, separate thrusters.",
        "foliage":"Natural leaf translucency, vertex-painted variation, wind-ready shader hints.",
        "building":"Modular wall + trim pieces, clean UVs, LODs for exterior/interior use.",
        "creature":"Anatomically plausible rigging, blendshapes for expressions, texture maps for subsurface scattering.",
        "prop":"Small interactive prop, collision-friendly geometry, simple LOD.",
        "furniture":"Usable interior furniture, separate cushions, PBR textures.",
        "clothing":"Cloth physics ready, multiple materials (fabric/leather), normal map for seams.",
        "sci-fi":"Futuristic design, neon emissives, procedural paneling.",
        "fantasy":"Ornate decorations, runes, slightly exaggerated proportions."
    }
    detail_text = details.get(category, "Game-ready asset with optimized topology and clean UVs.")
    return base + detail_text

def generate_record(i):
    asset_type = random.choice(ASSET_TYPES)
    category = random.choice(CATEGORIES)
    name = f"{random.choice(['Ancient','Broken','Sleek','Rusty','Glowing','Silent','Crystal','Ebon'])} {random.choice(['Sword','Bike','Tree','Crate','Statue','Helmet','Gauntlet','Bench'])}"
    rec = {
        "id": str(uuid.uuid4()),
        "asset_name": name,
        "asset_type": asset_type,
        "category": category,
        "description": f"{name} - {category} {asset_type} with game-ready PBR textures.",
        "generation_prompt": make_prompt(name, asset_type, category),
        "technical_specs": {
            "target_engine": random.choice(TARGET_ENGINES),
            "lods": random.sample(["high","medium","low"], k=random.randint(1,3)),
            "polycount": random_polycount(asset_type),
            "texture_size": random_texture_size(asset_type),
            "materials_count": random.randint(1,6),
            "rigged": random.choice([True,False]) if asset_type in ("character","3D_model") else False
        },
        "usage_tags": random.choice(USAGE_TAGS),
        "license": random.choice(LICENSES),
        "annotations": {
            "dominant_color": random.choice(DOM_COLORS),
            "silhouette_notes": random.choice(["compact","elongated","bulky","slender","asymmetric"]),
            "collision_hint": random.choice(["capsule","mesh","box","none"])
        },
        "source_type": random.choice(SOURCE_TYPES),
        "lang": "en",
        "created_at": datetime.utcnow().isoformat()
    }
    return rec

def main(n, out_jsonl="dataset.jsonl", out_csv="dataset.csv"):
    records=[]
    for i in range(n):
        records.append(generate_record(i))
    # write jsonl
    with open(out_jsonl,"w",encoding="utf8") as f:
        for r in records:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    # write csv (flatten some fields)
    with open(out_csv,"w",encoding="utf8",newline="") as f:
        writer=csv.writer(f)
        header=["id","asset_name","asset_type","category","description","generation_prompt",
                "target_engine","lods","polycount","texture_size","materials_count","rigged",
                "usage_tags","license","dominant_color","silhouette_notes","collision_hint","source_type","lang","created_at"]
        writer.writerow(header)
        for r in records:
            ts=r["technical_specs"]
            row=[
                r["id"],r["asset_name"],r["asset_type"],r["category"],r["description"],r["generation_prompt"],
                ts["target_engine"],"|".join(ts["lods"]),ts["polycount"],ts["texture_size"],ts["materials_count"],ts["rigged"],
                "|".join(r["usage_tags"]),r["license"],r["annotations"]["dominant_color"],r["annotations"]["silhouette_notes"],
                r["annotations"]["collision_hint"],r["source_type"],r["lang"],r["created_at"]
            ]
            writer.writerow(row)
    print(f"Generated {n} records -> {out_jsonl}, {out_csv}")

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("-n","--num",type=int,default=100,help="Number of records to generate")
    parser.add_argument("--jsonl",default="dataset.jsonl")
    parser.add_argument("--csv",default="dataset.csv")
    args=parser.parse_args()
    main(args.num, args.jsonl, args.csv)
