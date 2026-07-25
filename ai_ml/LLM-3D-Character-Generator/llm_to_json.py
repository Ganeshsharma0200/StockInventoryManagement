from openai import OpenAI
import json

# Setup OpenRouter client
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key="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",  # apna key yaha dalo
)

def generate_character_json(prompt):
    completion = client.chat.completions.create(
        model="x-ai/grok-4-fast:free",  # ya jo bhi model use karna ho
        messages=[
            {
                "role": "system",
                "content": "You are a game character designer. Output only valid JSON with fields: type, gender, body, gestures, clothing, special_features."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.7,
    )

    text_output = completion.choices[0].message.content

    try:
        data = json.loads(text_output)
    except Exception as e:
        print("⚠️ Could not parse JSON. Raw output:\n", text_output)
        print("Error:", e)
        return None

    # Save to file
    with open("character.json", "w") as f:
        json.dump(data, f, indent=4)

    print("✅ Character JSON saved to character.json")
    return data


# Test run
if __name__ == "__main__":
    prompt = "Create a tall male warrior with golden armor and a big sword."
    result = generate_character_json(prompt)
    print(result)
