FROM node:20-bookworm

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY src ./src
COPY prisma ./prisma

ENV PRISMA_CLI_BINARY_TARGETS="debian-openssl-3.0.x"
RUN npm run prisma:generate

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "src/app.js"]
