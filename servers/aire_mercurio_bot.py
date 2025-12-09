from fastapi.responses import FileResponse, JSONResponse
from fastapi import FastAPI, HTTPException

from playwright.sync_api import sync_playwright

from dotenv import load_dotenv
import os

load_dotenv()

AIRE_ENDPOINT=os.getenv("AIRE_ENDPOINT")
AIRE_USER=os.getenv("AIRE_USER")
AIRE_PASS=os.getenv("AIRE_PASS")

app = FastAPI()

async def skip_resource(route):
	resource_type = route.request.resource_type

	if resource_type in ("image", "media", "font", "stylesheet"):
		await route.abort()
	else:
		await route.continue_()

@app.get("/mercurio/aire")
async def descargar_pqr(rad_mercurio:str):
	if not AIRE_ENDPOINT:
		raise HTTPException(status_code=500, detail="AIRE_ENDPOINT environment missing")

	with sync_playwright() as p:
		browser = p.chromium.launch()
		page = browser.new_page(accept_downloads=True)
		login_path = f"{AIRE_ENDPOINT}/index.jsp?err="

		page.route("**/*", skip_resource)

		try:
			print(f"⌛ [login] cargando la pagina: {login_path}")
			page.goto(url=login_path, timeout=30000)
			print("✅ [login] pagina cargada")
		except Exception as e:
			print(f"❌ [login] Error: {str(e)}")
			browser.close()
			raise HTTPException(status_code=500, detail="no se pudo cargar la pagina del login")

		title_page = page.title()

		page.on("dialog", lambda dialog: dialog.accept())

		browser.close()

		return JSONResponse(
			status_code=200,
			content= {"title": title_page }
		)
