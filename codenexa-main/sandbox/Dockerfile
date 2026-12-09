FROM node:22-alpine
RUN apk add --no-cache python3
WORKDIR /app
COPY package.json ./
COPY app.js runner.js server.js ./
ENV SANDBOX_MODE=local
ENV SANDBOX_HOST=0.0.0.0
USER node
CMD ["node", "server.js"]
