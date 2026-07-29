FROM node:lts-alpine

WORKDIR /app

COPY ./chatapp/package*.json ./

RUN npm install

COPY ./chatapp .

EXPOSE 3000

ENTRYPOINT ["npm", "run", "dev"]