FROM node:22

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npx prisma generate

EXPOSE 3002

CMD ["sh", "-c", "npm run db:setup && npm start"]