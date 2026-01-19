# Stage 1: Build
FROM node:20-alpine AS build

WORKDIR /app

ARG DATABASE_URL
ENV DATABASE_URL=$DATABASE_URL

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run generate:prisma

RUN npm run build

RUN mkdir -p dist/swagger/docs && cp -r src/swagger/docs/* dist/swagger/docs
RUN mkdir -p dist/prisma && cp -r src/prisma/* dist/prisma/

# Stage 2: Runtime
FROM node:20-alpine AS runtime

WORKDIR /app

COPY --from=build /app/dist ./dist
COPY --from=build /app/package*.json ./
RUN npm ci

ENV NODE_ENV=production

ENTRYPOINT ["npm", "run", "start"]
