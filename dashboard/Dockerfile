FROM debian:trixie-slim

RUN apt-get update && apt-get install nodejs npm -y && \
    rm -rf /var/lib/apt/lists/* && \
    npm i -g @nestjs/cli

WORKDIR /usr/api

COPY ./api/package*.json ./

RUN npm i

COPY ./api/ ./

ENTRYPOINT ["npx", "nest", "start", "--watch"]