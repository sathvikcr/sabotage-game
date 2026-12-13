FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY client/package*.json ./client/
RUN npm --prefix client install --include=dev

COPY . .
RUN npm --prefix client run build

EXPOSE 3001
CMD ["npm", "start"]
