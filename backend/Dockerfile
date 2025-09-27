FROM node:18-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
RUN npm install --save-dev @types/pg @types/cors @types/uuid
COPY . .
RUN npm run build
EXPOSE 4000
CMD ["node", "start"]

