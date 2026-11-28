FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY client/package*.json ./client/
RUN npm --prefix client ci

COPY server ./server
COPY client ./client

RUN npm --prefix client run build

ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/app/data/shop.sqlite

EXPOSE 3000

CMD ["node", "server/index.js"]

