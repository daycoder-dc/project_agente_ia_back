#!/bin/bash
set -e

# Arranca LibreOffice en modo servidor (listener)
echo "Iniciando LibreOffice listener ..."
libreoffice --headless --acept="socket,host=127.0.0.1,port=2002;urp" --norestore &

# Espera que el listener esté listo
sleep 2
echo "Listener listo."
