from fastapi.responses import FileResponse, JSONResponse
from fastapi import FastAPI, HTTPException

from playwright.async_api import async_playwright, Route

from dotenv import load_dotenv
import os

load_dotenv()

AIRE_ENDPOINT=os.getenv("AIRE_ENDPOINT")
AIRE_USER=os.getenv("AIRE_USER")
AIRE_PASS=os.getenv("AIRE_PASS")

app = FastAPI()

async def skip_resource(route: Route):
	if route.request.resource_type in ("image", "media", "font", "stylesheet"):
		await route.abort()
	else:
		await route.continue_()

@app.get("/mercurio/aire")
async def descargar_pqr(rad_mercurio:str):
	if not AIRE_ENDPOINT:
		raise HTTPException(status_code=500, detail="AIRE_ENDPOINT environment missing")

	async with async_playwright() as p:
		browser = await p.chromium.launch()
		page = await browser.new_page(accept_downloads=True)
		login_path = f"{AIRE_ENDPOINT}/index.jsp?err="
		status = 500

		await page.route("**/*", skip_resource)

		try:
			print(f"⌛ [login] cargando la pagina: {login_path}")
			resp = await page.goto(url=login_path, timeout=30000)

			if resp is not None:
				status = resp.status
				if (status >= 400):
					raise Exception(f"La página devolvio un error: {status}")
		except Exception as e:
			print(f"❌ [login] Error: {str(e)}")
			await browser.close()
			raise HTTPException(status_code=status, detail="no se pudo cargar la pagina del login")

		print("✅ [login] pagina cargada")
		title_page = await page.title()

		page.on("dialog", lambda dialog: dialog.accept())

		await browser.close()

		return JSONResponse(
			status_code=200,
			content= {"title": title_page }
		)
