FROM node:20-alpine

WORKDIR /app

# Dépendances nécessaires pour compiler better-sqlite3 si besoin sur alpine
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Dossier persistant pour SQLite
RUN mkdir -p /data

ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/data/watchlist.db

EXPOSE 3000

CMD ["node", "server.js"]