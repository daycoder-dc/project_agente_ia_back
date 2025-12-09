from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium import webdriver

from fastapi import FastAPI, HTTPException, status
from fastapi.responses import FileResponse, JSONResponse
from dotenv import load_dotenv
import requests
import tempfile
import os

load_dotenv()

mercurio_endpoint = os.getenv("MERCURIO_DOMAIN")
mercurio_user = os.getenv("MERCURIO_USER")
mercurio_pass = os.getenv("MERCURIO_PASS")

CHROMIUMDRIVER_PATH = os.getenv("MERCURIO_CHROME_DRIVER")
CHROMEBROWSER_PATH = os.getenv("MERCURIO_CHROME_BROWSER")

print(f"""Drivers cargados:
mercurio_endpoint = {mercurio_endpoint}
mercurio_user = {mercurio_user}
mercurio_pass = {mercurio_pass}
CHROMIUMDRIVER_PATH = {CHROMIUMDRIVER_PATH}
CHROMEBROWSER_PATH = {CHROMEBROWSER_PATH}
""")

app = FastAPI()

@app.get("/mercurio")
async def descargar_pqr(rad_mercurio:str):
	if not CHROMIUMDRIVER_PATH or not CHROMEBROWSER_PATH:
		return  JSONResponse(status_code=500, content={"message": "Error de configuración del servidor."})

	options = webdriver.ChromeOptions()

	options.binary_location = CHROMEBROWSER_PATH
	options.page_load_strategy = "normal"

	options.add_argument("--headless")
	options.add_argument("--no-sandbox")
	options.add_argument("--disable-dev-shm-usage")
	options.add_argument("--disable-gpu")
	options.add_argument("--window-size=1920,1080")
	options.add_argument("--blink-settings=imagesEnabled=false")

	user_agent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
	options.add_argument(f'user-agent={user_agent}')

	service = Service(executable_path=CHROMIUMDRIVER_PATH)
	driver = webdriver.Chrome(service=service, options=options)
	pdf_url = None

	temp_dir = tempfile.gettempdir()
	local_filename = os.path.join(temp_dir, f"{rad_mercurio}.pdf")
	logger = [];

	try:
		if mercurio_endpoint and mercurio_user and mercurio_pass:
			driver.get(f"{mercurio_endpoint}/")

			WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "ingresar")))
			logger.append("✅ [info] login cargado")
			print("✅ [info] login cargado")

			# formulario login
			username_input = driver.find_element(By.ID, "usuario")
			password_input = driver.find_element(By.ID, "contrasena")
			login_button = driver.find_element(By.ID, "ingresar")

			# Datos del formulario login
			username_input.send_keys(mercurio_user)
			password_input.send_keys(mercurio_pass)
			login_button.click()

			logger.append("✅ [info] login enviado")
			print("✅ [info] login enviado")

			# validación en caso de que exista una sessión
			try:
				alert = WebDriverWait(driver, 15).until(EC.alert_is_present())
				alert.accept()

				logger.append("✅ [info] nueva sessión genearada")
				print("✅ [info] nueva sessión genearada")
			except:
				pass

			WebDriverWait(driver, 20).until(EC.visibility_of_element_located((By.ID, "Bar7")))
			logger.append("✅ [info] dashboard cargada")
			print("✅ [info] dashboard cargada")

			driver.get(f"{mercurio_endpoint}/ControlDoc/ParaDocumentos.jsp")

			WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "form1")))
			logger.append("✅ [info] formulario cargado")
			print("✅ [info] formulario cargado")

			main_window = driver.current_window_handle

			# formulario (Busqueda avanzada)
			num_radicado_input = driver.find_element(By.NAME, "idDocumento")
			clase_documento_select = driver.find_element(By.ID, "tipDocumento")
			fecha_rad_check = driver.find_element(By.NAME, "activarFecha")
			aceptar_button = driver.find_element(By.ID, "aceptar")

			# llenar y enviar formulario
			num_radicado_input.send_keys(rad_mercurio)

			select = Select(clase_documento_select)
			select.select_by_visible_text("Recibido")

			if fecha_rad_check.is_selected():
				fecha_rad_check.click()

			aceptar_button.click()

			WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "resultado")))
			logger.append(f"✅ [info] rad mercurio {rad_mercurio} cargado")
			print(f"✅ [info] rad mercurio {rad_mercurio} cargado")

			if (len(driver.window_handles) > 1):
				target_window = [w for w in driver.window_handles if w != main_window][0]
				driver.switch_to.window(target_window)
				driver.close()

				logger.append("✅ [info] ventana del visor cerrada y foco regresado a la ventana principal.")
				print("✅ [info] ventana del visor cerrada y foco regresado a la ventana principal.")

				driver.switch_to.window(main_window)

			tabla = driver.find_element(By.CSS_SELECTOR, "#resultado tbody")
			filas = tabla.find_elements(By.TAG_NAME, "tr")

			for fila in filas:
				pdf_button = fila.find_elements(By.XPATH, "//a[contains(@href, 'verImagen')]")

				if (len(pdf_button) >= 1):
					logger.append("✅ [info] documento encontrado")
					print("✅ [info] documento encontrado")

					pdf_button[0].click()

					WebDriverWait(driver, 20).until(EC.number_of_windows_to_be(2))
					logger.append("✅ [info] documento pdf listo para descargar")
					print("✅ [info] documento pdf listo para descargar")

					pdf_window = [w for w in driver.window_handles if w != main_window][0]
					driver.switch_to.window(pdf_window)
					pdf_url = driver.current_url
					logger.append(f"✅ [info] URL del PDF: {pdf_url}")
					print(f"✅ [info] URL del PDF: {pdf_url}")
					break

			if not pdf_url:
				raise HTTPException(status_code=404, detail=f"No se encontró PDF para el rad: {rad_mercurio}")

			logger.append("✅ [info] Iniciando descarga del PDF ...")
			print("✅ [info] Iniciando descarga del PDF ...")

			resp = requests.get(pdf_url, headers={'User-Agent': user_agent}, stream=True)

			if resp.status_code != 200:
				raise HTTPException(status_code=resp.status_code, detail="Error al descargar el PDF desde el URL.")

			with open(local_filename, 'wb') as f:
				for chunk in resp.iter_content(chunk_size=8192):
					f.write(chunk)

			logger.append("✅ [info] descarga completada")
			print("✅ [info] descarga completada")

			return FileResponse(
				path=local_filename,
				filename=f"{rad_mercurio}.pdf",
				media_type="application/pdf"
			)

	except HTTPException as e:
		print(e)

		logger.append(f"✖️ [Error] {str(e)}")
		print(f"✖️ [Error] {str(e)}")

		return JSONResponse(
			status_code= status.HTTP_500_INTERNAL_SERVER_ERROR,
			content= {
				"detail": e.detail,
				"logs": ",".join(logger)
			}
		)
	finally:
		driver.quit()
		logger.append("✅ [info] driver cerrado")
		print("✅ [info] driver cerrado")
