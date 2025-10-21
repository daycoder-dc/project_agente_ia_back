FROM node:22-slim

WORKDIR /app

COPY . .

RUN npm install

CMD ["node", "dist/main.js", "--env-file", ".env"]
