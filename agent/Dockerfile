# The site agent's image (agent/): built from the repository's root, which it shares the app's protocol and packages
# with, by .github/workflows/images.yml. Runs on each site's server, in docker/site/compose.yml.
FROM node:24-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build:agent



FROM node:24-alpine
# ffprobe, for each detect stream's resolution (Frigate needs it)
RUN apk add --no-cache ffmpeg
WORKDIR /app

ARG AGENT_VERSION=dev
ENV NODE_ENV=production \
    AGENT_VERSION=$AGENT_VERSION \
    DATA_DIR=/data

COPY --from=build /app/dist/agent.cjs ./agent.cjs

# its state (the last config, queued work) survives restarts in a volume; root, to write Frigate's config file
VOLUME /data
CMD ["node", "agent.cjs"]
