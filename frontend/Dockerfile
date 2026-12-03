FROM node:22-bookworm-slim AS build
WORKDIR /app
ARG APP
COPY ${APP}/package*.json ./
RUN npm ci
COPY ${APP}/ ./
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_CLIENT_APP_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build && npm prune --omit=dev

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app /app
USER node
CMD ["npm", "start"]
