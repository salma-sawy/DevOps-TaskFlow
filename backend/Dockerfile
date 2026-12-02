FROM node:22-alpine AS build-stage 

WORKDIR /app

COPY package*.json .

RUN npm ci --omit=dev # this will install the same dependencies every time from package-lock.json and remove development dependencies 

COPY ./src ./src

FROM node:22-alpine

WORKDIR /app2

ENV NODE_ENV=production

COPY --from=build-stage /app/node_modules ./node_modules

COPY --from=build-stage /app/src ./src

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://localhost:3000/health/ready || exit 1

USER node

CMD ["node", "src/server.js"]