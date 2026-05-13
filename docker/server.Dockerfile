# Language: Dockerfile
# Tools/Frameworks/Libraries: Node.js, Express, MongoDB/Mongoose, JWT

FROM node:20-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY server/package*.json ./
RUN npm install --omit=dev
COPY server ./
EXPOSE 5000
CMD ["npm", "start"]
