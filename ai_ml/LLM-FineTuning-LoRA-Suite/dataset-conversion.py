import json

out = []
with open("dataset.jsonl") as f:
    for line in f:
        r = json.loads(line)
        instruction = f"Generate game asset specifications for: {r['asset_name']}"
        output = json.dumps({
            "description": r["description"],
            "generation_prompt": r["generation_prompt"],
            "technical_specs": r["technical_specs"]
        })
        out.append({"instruction": instruction, "input": "", "output": output})

with open("finetune_dataset.jsonl","w") as f:
    for item in out:
        f.write(json.dumps(item) + "\n")
