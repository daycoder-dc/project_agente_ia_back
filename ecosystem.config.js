module.exports = {
  apps: [
    {
      name: "api",
      script: "npx nest start --env-file .env",
      watch: false
    },
    {
      name: "bot",
      script: "uvicorn servers.mercurio_bot:app --host 127.0.0.1 --port 3202",
      watch: false
    },
    {
      name: "pdf",
      script: "uvicorn servers.pdf_convert_server:app --host 127.0.0.1 --port 3201",
      watch: false
    }
  ]
}
