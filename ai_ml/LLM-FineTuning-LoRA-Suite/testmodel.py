from transformers import pipeline

pipe = pipeline("text-generation", model="./finetuned-asset-llm", tokenizer=tokenizer)

prompt = "### Instruction:\nGenerate game asset specifications for: Sci-fi Hover Bike\n### Response:\n"
print(pipe(prompt, max_new_tokens=200)[0]["generated_text"])
