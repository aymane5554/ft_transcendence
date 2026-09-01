# Stage 1: Build the app
FROM node:24-alpine AS build

WORKDIR /usr/src/app

RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma/
RUN npx prisma generate

COPY . .
RUN npm run build

FROM node:24-alpine AS prod

WORKDIR /usr/src/app

RUN apk add --no-cache openssl

COPY package*.json ./

RUN npm ci --omit=dev

COPY prisma ./prisma/
RUN npx prisma generate

COPY --from=build /usr/src/app/dist ./dist

EXPOSE 4000

CMD ["node", "dist/main"]