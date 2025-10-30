from fastapi import FastAPI, UploadFile, File, Response
from pdf2docx import Converter
import tempfile
import os

app = FastAPI()

@app.post("/convert")
async def convert_pdf_to_docx(file: UploadFile = File(...)):
	with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_pdf:
		content = await file.read()
		tmp_pdf.write(content)
		tmp_pdf.flush()

		output_path = tmp_pdf.name.replace(".pdf", ".docx")

		cv = Converter(tmp_pdf.name)
		cv.convert(output_path)
		cv.close()

	with open(output_path, "rb") as f:
		docx_data = f.read()

	os.remove(tmp_pdf.name)
	os.remove(output_path)

	return Response(
		content=docx_data,
		media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		headers={"Content-Disposition": f"attachment; filename={output_path}"}
	)
