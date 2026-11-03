FROM node:20-slim

# ffmpeg is required by your worker; procps gives us pgrep for monitoring
RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg procps \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production
EXPOSE 3000

# CHANGE "server.js" to your real entry file (app.js, index.js, src/server.js ...)
CMD ["node", "src/server.js"]
