from fastapi.responses import FileResponse
from fastapi import FastAPI, HTTPException

from playwright.async_api import async_playwright, Route, Page, Response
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

@app.get("/mercurio/aire")
async def descargar_pqr(rad_mercurio:str):
	if not AIRE_ENDPOINT or not AIRE_USER or not AIRE_PASS:
		raise HTTPException(status_code=500, detail="environment missing")

	async def skip_resource(route: Route):
		if route.request.resource_type in ("image", "media", "stylesheet"):
			await route.abort()
		else:
			await route.continue_()


	async with async_playwright() as p:
		browser = await p.chromium.launch(
			headless=False,
			args=[
				"--headless=new",
                "--disable-blink-features=AutomationControlled",
                "--no-sandbox",
                "--disable-setuid-sandbox",
				"--disable-dev-shm-usage",
				"--disable-gpu",
				"--disable-setuid-sandbox",
				"--exclude-switches=enable-automation",
				"--disable-extensions",
				"--mute-audio",
				"--ignore-certificate-error",
				"--disable-infobars",
				"--window-size=1920,1080",
            ]
		)

		context = await browser.new_context(
			user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
			viewport={"width": 1920, "height": 1080},
			accept_downloads=True
		)

		page = await context.new_page()

		login_path = f"{AIRE_ENDPOINT}/index.jsp"
		status = 500
		login_intens = 0

		await page.route("**/*", skip_resource)

		page.on("dialog", lambda dialog: dialog.accept())

		try:
			logger.info(f"[login] - cargando: {login_path}")
			resp = await page.goto(url=login_path, timeout=5000)

			if resp is not None:
				status = resp.status
				if (status >= 400):
					raise Exception(f"La página devolvio un error: {status}")

			logger.info("[login] - cargado")
		except Exception as e:
			logger.error(f"[login] - {str(e)}")
			await browser.close()
			raise HTTPException(status_code=status, detail="no se pudo cargar la pagina del login")

		await page.wait_for_timeout(6000)

		while login_intens < 3:
			try:
				login_intens += 1
				logger.info("[login] - llenando formulario")

				await page.fill("#usuario", AIRE_USER)
				await page.fill("#contrasena", AIRE_PASS)

				logger.info("[login] - ingresando")

				await page.click("#ingresar")
				await page.wait_for_selector("#mensajeSistema", timeout=8000)

				logger.info("[login] - exitoso!")
				break;
			except Exception as e:
				logger.error(f"[login] - fallido, quedan {3 - login_intens} intentos")

		if login_intens >= 3:
			await browser.close()
			raise HTTPException(status_code=status, detail="No se pudo ingresar al login")

		try:
			logger.info("[Busqueda avanzada] cargando")
			await page.goto(url=f"{AIRE_ENDPOINT}/servlet/ControllerMercurio?command=reporte&tipoOperacion=documentos&accion=param", timeout=8000)

			await page.wait_for_selector("#form1", timeout=8000)
			logger.info("[Busqueda avanzada] cargado")

			logger.info("[Busqueda avanzada] llenando formulario")
			await page.fill("[name='idDocumento']", rad_mercurio)
			await page.uncheck("[name='activarFecha']")

			logger.info("[Busqueda avanzada] enviando formulario")
			await page.click("#aceptar")
		except Exception as e:
			logger.error(f"[Busqueda avanzada] - {str(e)}")
			await browser.close()
			raise HTTPException(status_code=status, detail="No se pudo cargar el formulario de busqueda avanzada")

		try:
			await page.wait_for_selector("xpath=//a[contains(@href, 'verImagen')]", timeout=8000)
			logger.info(f"[Busqueda avanzada] resultados encontrados")

			logger.info("[visor pdf] esperando popup y haciendo clic...")
			async with page.context.expect_page() as page_info:
				await page.click("xpath=//a[contains(@href, 'verImagen')]")

			pdf_page = await page_info.value

			if not pdf_page:
				raise Exception("URL pdf no encontrada")

			logger.info("[visor pdf] Popup cargado. Extrayendo URL...")
			await pdf_page.wait_for_load_state("networkidle", timeout=10000)

			pdf_url = pdf_page.url
			await pdf_page.close()

			logger.info(f"[visor pdf] cargado - URL {pdf_url}")

			logger.info(f"[pdf] descargando archivo")

			async with page.expect_download() as download_info:
				await page.evaluate(
					"""async (pdfUrl) => {
						const blob = await fetch(pdfUrl).then(r => r.blob());
						const blobUrl = URL.createObjectURL(blob);
						const a = document.createElement('a');
						a.href = blobUrl;
						a.download = 'archivo.pdf';
						document.body.appendChild(a);
						a.click();
						a.remove();
						URL.revokeObjectURL(blobUrl);
					}""",
					pdf_url
				)

			download = await download_info.value

			temp_dir = tempfile.gettempdir()
			local_filename = os.path.join(temp_dir, f"{rad_mercurio}.pdf")

			await download.save_as(local_filename)
			await browser.close()

			logger.info(f"[pdf] descargado")

			return FileResponse(
				path=local_filename,
				filename=f"{rad_mercurio}.pdf",
				media_type="application/pdf"
			)
		except Exception as e:
			logger.error(f"[{rad_mercurio}] - {str(e)}")
			await browser.close()
			raise HTTPException(status_code=500, detail="No se pudo descargar el archivo pdf")
