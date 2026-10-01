FROM node:22

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .


EXPOSE 3002
        
CMD ["sh", "-c", "npx prisma generate && npm run db:setup && npm start"]