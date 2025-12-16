from playwright.async_api import Route, async_playwright, ViewportSize
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from dotenv import load_dotenv

import tempfile
import requests
import logging
import os

# carga las variables de entorno
load_dotenv()

# variables de entorno de afinia
AFINIA_MERCURIO = os.getenv("AFINIA_MERCURIO")
AFINIA_MERCURIO_USER = os.getenv("AFINIA_MERCURIO_USER")
AFINIA_MERCURIO_PASS = os.getenv("AFINIA_MERCURIO_PASS")

# variables de entorno de aire
AIRE_MERCURIO = os.getenv("AIRE_MERCURIO")
AIRE_MERCURIO_USER = os.getenv("AIRE_MERCURIO_USER")
AIRE_MERCURIO_PASS = os.getenv("AIRE_MERCURIO_PASS")

# Configuración para el navegador chrome
CHROMIUM_USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36"
CHROMIUM_VIEWPORT:ViewportSize = {"width": 1920, "height": 1080}
CRHOMIUM_ARGS = [
    "--headless=new",
    "--disable-blink-features=AutomationControlled",
    "--exclude-switches=enable-automation",
    "--ignore-certificate-error",
    "--window-size=1920,1080",
    "--mute-audio",
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--disable-gpu",
    "--disable-setuid-sandbox",
    "--disable-extensions",
    "--disable-infobars",
]

logging.basicConfig(level=logging.INFO, format="\x1b[32m%(levelname)s\x1b[0m:\t  [%(asctime)s] - %(message)s")
logger = logging.getLogger("Bot")

async def skip_resource(route: Route):
    """
    permite saltar la carga de archivos no relevantes para el uso del aplicativo,
    como; estilos css, images y archivos multimedia. esto con el fin de acelerar la
    descarga del aplicativo web.
    """
    if route.request.resource_type in ("image", "media", "stylesheet"):
        await route.abort()
    else:
        await route.continue_()

async def bot_afinia(rad_mercurio:str):
    if not AFINIA_MERCURIO or not AFINIA_MERCURIO_USER or not AFINIA_MERCURIO_PASS:
        raise HTTPException(
            status_code=500,
            detail="Alguna variable del entorno afinia no se cargo"
		)

    async with async_playwright() as p:
        browser = await p.chromium.launch(args=CRHOMIUM_ARGS, headless=False)
        context = await browser.new_context(
            user_agent=CHROMIUM_USER_AGENT,
            viewport=CHROMIUM_VIEWPORT,
            accept_downloads=True
        )

        page = await context.new_page()
        page.on("dialog", lambda dialog: dialog.accept())

        await page.route("**/*", skip_resource)

        # cargar pagina del login
        try:
            logger.info("[login] cargando página ...")
            await page.goto(url=f"{AFINIA_MERCURIO}/index.jsp", timeout=30000)
            logger.info("[login] pagina cargada")
        except Exception as e:
            logger.error(f"[login] carga fallida: {str(e)}")
            await browser.close()
            raise HTTPException(
                status_code=500,
                detail="La página del login falló en cargar"
            )

        # verificar form login y llenar datos del usuario
        try:
            logger.info("[login] verficando formulario login ...")
            await page.wait_for_selector("#form1", timeout=5000)
            logger.info("[login] formulario login verificado")
            await page.fill("#usuario", AFINIA_MERCURIO_USER, timeout=3000)
            await page.fill("#contrasena", AFINIA_MERCURIO_PASS, timeout=3000)
            await page.click("#ingresar")
            logger.info("[login] formulario login lleno y enviando ...")
            await page.wait_for_selector("#mensajeSistema", timeout=30000)
            logger.info("[login] inicio de sesión exitos")
        except Exception as e:
            logger.error(f"[login] inicio de sesión no exitoso: {str(e)}")
            await browser.close()
            raise HTTPException(
                status_code=500,
                detail="No se pudo hacer login"
            )

        # abrir form de busqueda avanzada del documento
        try:
            logger.info("[busqueda] cargando formulario ...")
            await page.goto(f"{AFINIA_MERCURIO}/servlet/ControllerMercurio?command=reporte&tipoOperacion=documentos&accion=param", timeout=8000)
            await page.wait_for_selector("#form1", timeout=8000)
            logger.info("[busqueda] formulario cargado")
            await page.fill("[name='idDocumento']", rad_mercurio)
            await page.uncheck("[name='activarFecha']")
            await page.click("#aceptar")
            logger.info("[busqueda] formulario lleno y enviando ...")
            await page.wait_for_selector("xpath=//a[contains(@href, 'verImagen')]", timeout=8000)
            logger.info("[busqueda] documento encontrado")
        except Exception as e:
            logger.error(f"[busqueda] falló el llenado o busqueda del documento: {str(e)}")
            await browser.close()
            raise HTTPException(
                status_code=500,
                detail="Falló la busqueda del documento"
            )

        # descarga del documento
        try:
            logger.info("[pdf] descargando documento ...")
            async with page.context.expect_page() as page_info:
                await page.click("xpath=//a[contains(@href, 'verImagen')]")

            pdf_page = await page_info.value

            if pdf_page:
                res = requests.get(pdf_page.url, headers={"User-Agent": CHROMIUM_USER_AGENT}, stream=True)
                if res.status_code == 200:
                    await pdf_page.close()

                    temp = tempfile.gettempdir()
                    file = os.path.join(temp, f"{rad_mercurio}.pdf")

                    with open(file, "wb") as f:
                        for chunk in res.iter_content(chunk_size=8192):
                            f.write(chunk)

                    logger.info("[pdf] documento descargado")
                    return FileResponse(
                        path=file,
                        filename=f"{rad_mercurio}.pdf",
                        media_type="application/pdf"
                    )

            raise Exception("No se pudo descargar el documento")
        except Exception as e:
            logger.error(f"[pdf] falló la descarga del documento: {str(e)}")
            await browser.close()
            raise HTTPException(
                status_code=500,
                detail="No se pudo descargar el documento pdf"
            )

async def bot_aire(rad_mercurio:str):
    if not AIRE_MERCURIO or not AIRE_MERCURIO_USER or not AIRE_MERCURIO_PASS:
        raise HTTPException(
            status_code=500,
            detail="Alguna variable del entorno de aire no se cargo"
        )

    async with async_playwright() as p:
        intents = 0
        browser = await p.chromium.launch(args=CRHOMIUM_ARGS, headless=False)
        context = await browser.new_context(
            user_agent=CHROMIUM_USER_AGENT,
            viewport=CHROMIUM_VIEWPORT,
            accept_downloads=True
        )

        page = await context.new_page()
        page.on("dialog", lambda dialog: dialog.accept())

        await page.route("**/*", skip_resource)

        # inicio de sesión
        while intents < 3:
            # cargar pagina de login
            try:
                logger.info("[login] cargando pagina ...")
                await page.goto(url=f"{AIRE_MERCURIO}/index.jsp", timeout=30000)
                logger.info("[login] pagina cargada")
            except Exception as e:
                logger.error(f"[login] falló el cargue de la pagina del login: {str(e)}")
                await browser.close()
                raise HTTPException(
                    status_code=500,
                    detail="La pagina del login falló en cargar"
                )

            # verficar form login y llenar los datos del usuario
            try:
                intents += 1
                logger.info("[login] verificando formulario login ...")
                await page.wait_for_selector("#form1", timeout=5000)
                logger.info("[login] formulario login verificado")
                await page.fill("#usuario", AIRE_MERCURIO_USER, timeout=3000)
                await page.fill("#contrasena", AIRE_MERCURIO_PASS, timeout=3000)
                await page.click("#ingresar")
                logger.info("[login] formulario login lleno y enviando ...")
                await page.wait_for_selector("#mensajeSistema", timeout=30000)
                logger.info("[login] inicio de sesión exitoso")
                break;
            except Exception as e:
                logger.error(f"[login] inicio de sesión no exitoso: {str(e)}")
                logger.info(f"[login] intentando nuevamente, resta {3 - intents} intentos")

        if intents >= 3:
            logger.error("[login] no se pudo iniciar sesión, en los 3 intentos")
            await browser.close()
            raise HTTPException(
                status_code=500,
                detail="No se pudo iniciar sesión"
            )

        # abrir form de busqueda avanzada del documento
        try:
            logger.info("[busqueda] cargando formulario ...")
            await page.goto(f"{AIRE_MERCURIO}/servlet/ControllerMercurio?command=reporte&tipoOperacion=documentos&accion=param", timeout=8000)
            await page.wait_for_selector("#form1", timeout=8000)
            logger.info("[busqueda] formulario cargado")
            await page.fill("[name='idDocumento']", rad_mercurio)
            await page.uncheck("[name='activarFecha']")
            await page.click("#aceptar")
            logger.info("[busqueda] formulario lleno y enviando ...")
            await page.wait_for_selector("xpath=//a[contains(@href, 'verImagen')]", timeout=8000)
            logger.info("[busqueda] docuemnto encontrado")
        except Exception as e:
            logger.error(f"[busqueda] falló el llenado o busqueda del documento: {str(e)}")
            await browser.close()
            raise HTTPException(
                status_code=500,
                detail="Fallo la busqueda del documento"
            )

        # descarga del documento
        try:
            logger.info("[pdf] descargando documento ...")
            async with page.context.expect_page() as page_info:
                await page.click("xpath=//a[contains(@href, 'verImagen')]")

            pdf_page = await page_info.value

            if pdf_page:
                async with page.expect_download() as download_info:
                    await page.evaluate("""
                        async (pdfUrl) => {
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
                        pdf_page.url
                    )

                downlaod = await download_info.value
                await pdf_page.close()

                temp = tempfile.gettempdir()
                file = os.path.join(temp, f"{rad_mercurio}.pdf")

                await downlaod.save_as(file)
                await browser.close()

                logger.info("[pdf] documento descargado")

                return FileResponse(
                    path=file,
                    filename=f"{rad_mercurio}.pdf",
                    media_type="application/pdf"
                )

            raise Exception("No se pudo descargar el documento")
        except Exception as e:
            logger.error(f"[pdf] falló la descarga del documento: {str(e)}")
            await browser.close()
            raise HTTPException(
                status_code=500,
                detail="No se pudo descargar el documento pdf"
            )

# FastAPI - Microservicio para controlar los bot.
app = FastAPI()

@app.get("/mercurio/aire")
async def mecurio_aire_pqr(rad_mercurio:str):
    return await bot_aire(rad_mercurio)

@app.get("/mercurio/afinia")
async def mercuri_afinia_pqr(rad_mercurio:str):
	return await bot_afinia(rad_mercurio)
