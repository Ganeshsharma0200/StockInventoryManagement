from datasets import load_dataset
from transformers import AutoTokenizer, AutoModelForCausalLM, TrainingArguments, Trainer
from peft import get_peft_model, LoraConfig, TaskType

dataset = load_dataset("json", data_files="finetune_dataset.jsonl")

model_name = "mistralai/Mistral-7B-v0.1"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name)

lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    r=8,
    lora_alpha=16,
    lora_dropout=0.1
)
model = get_peft_model(model, lora_config)

def preprocess(example):
    text = f"### Instruction:\n{example['instruction']}\n### Response:\n{example['output']}"
    return {"input_ids": tokenizer(text, truncation=True, padding="max_length", max_length=512).input_ids}

tokenized = dataset.map(preprocess)

args = TrainingArguments(
    output_dir="./finetuned-asset-llm",
    per_device_train_batch_size=2,
    num_train_epochs=1,
    save_strategy="epoch",
    logging_dir="./logs",
    learning_rate=2e-4,
)

trainer = Trainer(
    model=model,
    args=args,
    train_dataset=tokenized["train"],
)
trainer.train()
