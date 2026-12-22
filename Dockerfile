FROM node:22-slim
WORKDIR /app
COPY . .
ENV NODE_ENV=production DATA_DIR=/data TRUST_PROXY=1
CMD ["node","--disable-warning=ExperimentalWarning","server.js"]
