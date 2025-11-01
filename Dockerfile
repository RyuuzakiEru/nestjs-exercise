FROM node:22-alpine AS node
RUN corepack enable pnpm
RUN corepack use pnpm@10.20.0
RUN pnpm --version
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

FROM node AS development
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build
RUN chown -R nestjs:nodejs /app
USER nestjs
EXPOSE 3000
CMD ["pnpm", "run", "start:dev"]

FROM node AS production
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
COPY --from=development /app/dist ./dist
RUN chown -R nestjs:nodejs /app
USER nestjs
EXPOSE 3000
CMD ["node", "dist/main.js"]

