FROM node:22-alpine
WORKDIR /app
COPY package.json tsconfig.json ./
RUN npm install --omit=dev
COPY src ./src
EXPOSE 8086
CMD ["node", "src/server.ts"]
