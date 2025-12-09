from fastapi import FastAPI, HTTPException, status
from fastapi.responses import FileResponse, JSONResponse

from playwright.async_api import async_playwright

from dotenv import load_dotenv
import os

load_dotenv()

AIRE_ENDPOINT=os.getenv("AIRE_ENDPOINT")
AIRE_USER=os.getenv("AIRE_USER")
AIRE_PASS=os.getenv("AIRE_PASS")

print(f"""
AIRE_ENDPOINT={AIRE_ENDPOINT}
AIRE_USER={AIRE_USER}
AIRE_PASS={AIRE_PASS}
""")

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
		return JSONResponse(status_code=500, content={"error": "AIRE_ENDPOINT environment missing"})

	async with async_playwright() as p:
		browser = await p.chromium.launch()
		context = await browser.new_context(accept_downloads=True)
		page = await context.new_page()

		await page.route("**/*", skip_resource)

		try:
			print("⌛ Cargado login ...")
			await page.goto(url=f"{AIRE_ENDPOINT}/index.jsp", timeout=30000)
		except Exception as e:
			print(str(e))

			await browser.close()
			return JSONResponse(status_code=500, content= {"error": "no se pudo cargar la pagina del login"})

		print("✅ Login cargado")

		title_page = await page.title()

		page.on("dialog", lambda dialog: dialog.accept())

		await browser.close()

		return JSONResponse(
			status_code=200,
			content= {"title": title_page }
		)
