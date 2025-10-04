FROM node:22

WORKDIR /app

COPY . .

RUN npm install

CMD ["node", "dist/main.js", "--env-file", ".env"]
