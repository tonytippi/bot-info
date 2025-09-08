FROM node:20-alpine

WORKDIR /app

# Install deps first for better caching
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev

# Copy source
COPY src ./src
COPY README.md ./

ENV NODE_ENV=production

CMD ["node", "src/index.js"]

