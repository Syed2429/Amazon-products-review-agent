from PyPDF2 import PdfReader

pdf_path = r"d:\Projects -exp\Munshot\moonshot_ai_agent_intern_assignment (1).pdf"
output_path = r"d:\Projects -exp\Munshot\assignment_text.txt"

reader = PdfReader(pdf_path)
all_text = []
for i, page in enumerate(reader.pages):
    text = page.extract_text()
    all_text.append(f"\n=== PAGE {i+1} ===\n{text}")

with open(output_path, "w", encoding="utf-8") as f:
    f.write("\n".join(all_text))

print(f"Extracted {len(reader.pages)} pages to assignment_text.txt")
