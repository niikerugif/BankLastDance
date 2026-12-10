# Site + servidor de login em um container só (igual ao Rotino).
# Na Upbase: DATABASE_URL vem do banco do projeto; AUTH_SECRET você grava como variável secreta.
FROM node:22-alpine
WORKDIR /app
COPY server/package.json server/package.json
RUN cd server && npm install --omit=dev
COPY . .
ENV NODE_ENV=production PORT=3000 STORE=./server/store-postgres.mjs
EXPOSE 3000
USER node
CMD ["node", "server/server.mjs"]
