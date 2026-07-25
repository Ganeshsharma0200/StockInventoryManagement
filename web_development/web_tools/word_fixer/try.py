from docx import Document
import re

def fix_text(text):
    # Fix joined words (basic logic)
    text = re.sub(r'([a-z])([A-Z])', r'\1 \2', text)

    # Fix missing spaces after full stop
    text = re.sub(r'\.(\w)', r'. \1', text)

    # Clean extra spaces
    text = re.sub(r'\s+', ' ', text)

    # Paragraph split
    text = text.replace(". ", ".\n\n")

    return text.strip()

def fix_word_file(input_file, output_file):
    doc = Document(input_file)
    new_doc = Document()

    new_doc.add_heading("Fixed Document", level=1)

    for para in doc.paragraphs:
        if para.text.strip():
            fixed = fix_text(para.text)
            new_doc.add_paragraph(fixed)

    new_doc.save(output_file)
    print("✅ File fixed successfully!")

# ==== USE HERE ====
input_path = "file.docx"     # apni file ka naam
output_path = "fixed_output.docx"

fix_word_file(input_path, output_path)
