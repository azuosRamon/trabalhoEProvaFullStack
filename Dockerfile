FROM node:20-alpine

WORKDIR /usr/src/app

COPY package*.json ./
COPY prisma ./prisma/

# Instala as dependências
RUN npm install

# Gera o client do Prisma internamente
RUN npx prisma generate

COPY . .

EXPOSE 3000

# O comando 'npm run dev' agora vai rodar o db push + nodemon automaticamente!
CMD ["npm", "run", "dev"]