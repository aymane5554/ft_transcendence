FROM node:24-alpine

RUN apk add --no-cache openssl

WORKDIR /usr/api

COPY ./package*.json ./

RUN npm ci

COPY . .

RUN npx prisma generate

RUN npm run build

ENTRYPOINT ["node", "/usr/api/dist/main.js"]