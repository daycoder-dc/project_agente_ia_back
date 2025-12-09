from fastapi.responses import FileResponse, JSONResponse
from fastapi import FastAPI, HTTPException

from playwright.async_api import async_playwright, Route, Page
from dotenv import load_dotenv

import tempfile
import logging
import os

load_dotenv()

AIRE_ENDPOINT=os.getenv("AIRE_ENDPOINT")
AIRE_USER=os.getenv("AIRE_USER")
AIRE_PASS=os.getenv("AIRE_PASS")

app = FastAPI()

logging.basicConfig(level=logging.INFO, format="\x1b[32m%(levelname)s\x1b[0m:\t  [%(asctime)s] - %(message)s")
logger = logging.getLogger("Aire Mercurio Bot")

async def skip_resource(route: Route):
	if route.request.resource_type in ("image", "media", "font", "stylesheet"):
		await route.abort()
	else:
		await route.continue_()

@app.get("/mercurio/aire")
async def descargar_pqr(rad_mercurio:str):
	if not AIRE_ENDPOINT or not AIRE_USER or not AIRE_PASS:
		raise HTTPException(status_code=500, detail="environment missing")

	async with async_playwright() as p:
		browser = await p.chromium.launch(headless=False)
		page = await browser.new_page(accept_downloads=True)
		login_path = f"{AIRE_ENDPOINT}/index.jsp"
		status = 500
		login_intens = 0

		await page.route("**/*", skip_resource)

		try:
			logger.info(f"[login] - cargando la pagina: {login_path}")
			resp = await page.goto(url=login_path, timeout=10000)

			if resp is not None:
				status = resp.status
				if (status >= 400):
					raise Exception(f"La página devolvio un error: {status}")
		except Exception as e:
			logger.error(f"[login] - {str(e)}")
			await browser.close()
			raise HTTPException(status_code=status, detail="no se pudo cargar la pagina del login")

		logger.info("[login] - pagina cargada")

		page.on("dialog", lambda dialog: dialog.accept())
		await page.wait_for_timeout(6000)

		while (login_intens < 3):
			try:
				login_intens += 1
				logger.info("[login] - rellenando formulario login")

				await page.fill("#usuario", AIRE_USER)
				await page.fill("#contrasena", AIRE_PASS)

				logger.info("[login] - ingresando")

				await page.click("#ingresar")
				await page.wait_for_selector("#mensajeSistema", timeout=3000)

				logger.info("[login] - exitoso!")
				break;
			except Exception as e:
				logger.error(f"[login] - {str(e)}")

		if (login_intens >= 3):
			await browser.close()
			raise HTTPException(status_code=status, detail="No se pudo ingresar al login")

		try:
			logger.info("[Busqueda avanzada] cargando formulario")
			await page.goto(url=f"{AIRE_ENDPOINT}/servlet/ControllerMercurio?command=reporte&tipoOperacion=documentos&accion=param", timeout=6000)

			await page.wait_for_selector("#form1", timeout=6000)
			logger.info("[Busqueda avanzada] formulario cargado")

			logger.info("[Busqueda avanzada] rellenando formulario")
			await page.fill("[name='idDocumento']", rad_mercurio)
			await page.uncheck("[name='activarFecha']")

			logger.info("[Busqueda avanzada] enviando formulario")
			await page.click("#aceptar")
		except Exception as e:
			logger.error(f"[Busqueda avanzada] - {str(e)}")
			await browser.close()
			raise HTTPException(status_code=status, detail="No se pudo cargar el formulario de busqueda avanzada")

		try:
			pdf_page: None | Page = None

			def popup_handle(p):
				nonlocal pdf_page
				pdf_page = p

			page.once("popup", popup_handle)

			await page.wait_for_selector("xpath=//a[contains(@href, 'verImagen')]", timeout=15000)
			logger.info(f"[{rad_mercurio}] resultados encontrados")

			await page.click("xpath=//a[contains(@href, 'verImagen')]")
			await page.wait_for_timeout(10000)

			if not pdf_page:
				raise Exception("No se pudo descargar el archivo pdf")

			logger.info(f"[{rad_mercurio}] visor pdf abierto - URL: {pdf_page.url}")

			logger.info(f"[{rad_mercurio}] descargando pdf")
			res_pdf = await pdf_page.request.get(pdf_page.url)

			if res_pdf.status_code != 200:
				status = res_pdf.status_code
				raise Exception("No se pudo descargar el archivo pdf")

			temp_dir = tempfile.gettempdir()
			local_filename = os.path.join(temp_dir, f"{rad_mercurio}.pdf")
			content = await res_pdf.body()

			with open(local_filename, 'wb') as f:
				f.write(content)

			logger.info(f"[{rad_mercurio}] pdf descargado")
			await browser.close()

			return FileResponse(
				path=local_filename,
				filename=f"{rad_mercurio}.pdf",
				media_type="application/pdf"
			)
		except Exception as e:
			logger.error(f"[{rad_mercurio}] - {str(e)}")
			await browser.close()
			raise HTTPException(status_code=status, detail="No se pudo descargar el archivo pdf")
