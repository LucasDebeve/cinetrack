FROM node:22-alpine

WORKDIR /app

# better-sqlite3 fournit un binaire précompilé pour alpine : pas besoin de compilateur
RUN npm install -g pnpm@10.2.0

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile

COPY . .

# Dossier persistant pour SQLite
RUN mkdir -p /data

ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/data/watchlist.db

EXPOSE 3000

CMD ["node", "server.js"]