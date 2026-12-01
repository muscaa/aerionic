FROM node:24-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
# NEXT_PUBLIC_* are written into the code by `next build`, so they're fixed per image: the "images" GitHub workflow
# passes them from the repository's Actions variables (Settings → Secrets and variables → Actions → Variables)
ARG NEXT_PUBLIC_URL
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ENV NEXT_PUBLIC_URL=$NEXT_PUBLIC_URL \
    NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build



FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

# Next's standalone server: server.js with only the node_modules it traced, then the files it serves as they are
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
# what .next/migrate.cjs applies before the app starts (the app stack's `migrate` service): the app's migrations,
# and the workflow engine's, at the path it reads them from
COPY --from=build --chown=node:node /app/.next/migrate.cjs ./.next/migrate.cjs
COPY --from=build --chown=node:node /app/drizzle ./drizzle
COPY --from=build --chown=node:node /app/node_modules/@workflow/world-postgres/src/drizzle/migrations ./node_modules/@workflow/world-postgres/src/drizzle/migrations

USER node
EXPOSE 3000
CMD ["node", "server.js"]
