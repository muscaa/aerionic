# Deploying

One VPS runs everything with Docker, and almost nothing on it is irreplaceable: the compose files are in this folder,
the images in GitHub's registry, the secrets in the password manager, and the database is backed up to R2 every
night. Rebuilding is: run `bootstrap.sh`, add the stacks in Portainer, restore the latest dump, set up the proxy host,
point DNS at the new VPS.

```
                Cloudflare (DNS, proxy, Turnstile, R2 for backups)
                        │  https, ports 80/443
┌─────────────── VPS ───┼───────────────────────────────────────────────┐
│  edge   nginx proxy manager                                            │
│  app    aerionic (ghcr.io image) ← migrate (runs first, then exits)    │
│  db     postgres ← backup (nightly dump → R2)                          │
│  ops    whodb · uptime-kuma · dozzle          ┐ only over WireGuard    │
│  base   wg-easy · portainer (bootstrap.sh)    ┘                        │
└────────────────────────────────────────────────────────────────────────┘
```

| Folder | What | Deployed by |
| --- | --- | --- |
| `base/` | WireGuard (wg-easy) and Portainer | `bootstrap.sh`, with `docker compose` |
| `stacks/db/` | Postgres 18, nightly backups to R2 | Portainer |
| `stacks/app/` | the app, its migrations before it | Portainer |
| `stacks/edge/` | Nginx Proxy Manager, the site's HTTPS | Portainer |
| `stacks/ops/` | WhoDB, Uptime Kuma, Dozzle | Portainer |

The images the stacks pull aren't built here: the app's from the `Dockerfile` at the repository's root, the backup's
from `docker/backup/`, both by `.github/workflows/images.yml`.

Every stack is on the `aerionic` network (`172.30.0.0/24`), so they reach each other by service name (`postgres`,
`aerionic`). The admin tools have fixed addresses, reachable once connected to WireGuard:

| What | Address |
| --- | --- |
| wg-easy | http://172.30.0.2:51821 |
| Portainer | https://172.30.0.3:9443 (user `admin`) |
| WhoDB | http://172.30.0.4:8080 (server `postgres`) |
| Uptime Kuma | http://172.30.0.5:3001 |
| Dozzle | http://172.30.0.6:8080 |
| Nginx Proxy Manager | http://172.30.0.7:81 |
| Postgres | 172.30.0.10:5432, for a local client |

## Before the first deploy

Once, outside the VPS:

1. **GitHub variables.** `NEXT_PUBLIC_*` values are written into the code by `next build`, so they're set where the
   image is built, not in Portainer: the repository's Settings → Secrets and variables → Actions → **Variables** tab
   (not Secrets: they end up in the browser's code anyway).
   - `NEXT_PUBLIC_URL`: the site's address, `https://<domain>`, no trailing slash. Required, the build fails without
     it. Better Auth and the links in emails use it.
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`: Turnstile's site key; leave it out for no captcha. Set it together with the
     app stack's `TURNSTILE_SECRET_KEY`.

   Changing either takes a new build: run the `images` workflow again for the release (Actions → images → Run
   workflow, with its tag), then "Re-pull image" in Portainer.
2. **GitHub images.** Publish a release from `main` (see Releasing, below) and check the `images` workflow built
   `aerionic` and `aerionic-backup` (Packages, on your profile). If the repository is private, so are the packages: Portainer then needs a registry login
   (Registries → Add → GitHub, with a personal access token that has `read:packages`).
3. **R2.** Two private buckets, each with its own API token:
   - `aerionic-backups`, the database dumps: a token that can only write to it (the db stack).
   - `aerionic-evidence`, incident snapshots and clips, which the site servers upload straight into with links the app
     signs: a token that can read and write it (the app stack's `S3_*`). Nothing else keeps footage, not the VPS nor the
     site servers. Optionally, a lifecycle rule deleting objects older than the longest retention you sell, as a
     backstop to the app's nightly clean-up.
4. **Cloudflare.**
   - SSL/TLS mode **Full (strict)**: Cloudflare to the VPS over HTTPS, with a real certificate (NPM gets one below).
   - An API token for the certificate: My Profile → API Tokens → "Edit zone DNS" template, the site's zone. NPM uses
     it to prove it owns the domain, through DNS, which works behind Cloudflare's proxy.
   - Turnstile, if you want the captcha: a widget for the domain, its site key in GitHub (step 1), its secret in the
     app stack.
5. **Email.** In Resend, verify the domain and add the SPF, DKIM and DMARC records it shows.
6. **Secrets.** Fill in each `stack.env.example` and `base/.env.example` into a note per stack in the password
   manager, with the Cloudflare token. Generate `BETTER_AUTH_SECRET` with `openssl rand -base64 48`.

## Building the VPS (about an hour)

A netcup VPS running Ubuntu 24.04 or Debian 12, Generation 12 or newer so it has the SCP firewall, logged into as
root with the password from netcup's welcome email.

1. **Firewall.** In netcup's Server Control Panel, the server → Firewall → Configure, then allow inbound `22/tcp`,
   `51820/udp` (WireGuard), `80/tcp` and `443/tcp`, and nothing else. This is the only firewall: there's none on the
   VPS, which is the better arrangement anyway, because the SCP's rules sit in front of the host and so also cover
   the ports Docker publishes — a firewall on the VPS doesn't. While `22/tcp` is open to everything and root logs in
   with a password, narrow that one rule to your own address if you can; step 10 closes it for good.
2. **Bootstrap.** The clone takes only `deploy/`, and only the file contents it needs: see "The VPS's clone" below.
   ```sh
   ssh root@<vps>
   git clone --filter=blob:none --no-checkout --single-branch --branch main \
       https://github.com/<owner>/aerionic /opt/aerionic
   cd /opt/aerionic
   git sparse-checkout set --no-cone '/deploy/'
   git checkout main
   cp deploy/base/.env.example deploy/base/.env && nano deploy/base/.env  # from the password manager
   ./deploy/bootstrap.sh
   ```
   A private repository needs a token in the clone URL (`https://<token>@github.com/…`), or a deploy key.
3. **WireGuard.** From your computer, `ssh -L 51821:127.0.0.1:51821 root@<vps>`, open http://localhost:51821, sign in
   as `admin`, add a client and import it in the WireGuard app. Connected, the addresses above work.
4. **Portainer**, https://172.30.0.3:9443.
5. **Stacks**, in this order: Stacks → Add stack → Repository, this repository, branch `main`, compose path
   `deploy/stacks/<name>/compose.yml`, then the stack's variables from the password manager (Advanced mode lets you
   paste them all at once). Turn on GitOps updates if you want a push to `main` to redeploy them.
   1. `db`, then restore the database, if there's one to restore (below).
   2. `app`, with `APP_VERSION` set to the release to run (its version, e.g. `1.2.0`).
   3. `edge`, then set it up (next step).
   4. `ops`, then in Uptime Kuma: monitors for `http://aerionic:3000/api/health` and `https://<domain>`, a "Push"
      monitor for the backups (its url is the db stack's `BACKUP_HEARTBEAT_URL`), and a notification channel.
6. **Nginx Proxy Manager**, http://172.30.0.7:81. On the first visit it asks for an admin account (older versions
   start with `admin@example.com` / `changeme` instead: change it).
   - SSL Certificates → Add → Let's Encrypt: domains `<domain>` and `*.<domain>`, "Use a DNS Challenge", provider
     Cloudflare, with the token. Renewed by NPM.
   - Hosts → Proxy Hosts → Add: `<domain>` (and `www.<domain>` if you use it). Scheme `http`, host `aerionic`, port
     `3000`, "Block Common Exploits" on. SSL tab: that certificate, "Force SSL" and "HTTP/2" on.
   - **The workflow engine's routes.** Same proxy host → Advanced tab, paste:
     ```nginx
     # the workflow engine's internal routes: no authentication of their own, only ever called by the app itself
     # over loopback, never through here
     location ^~ /.well-known/workflow/ {
         return 404;
     }
     ```
     See "Workflows" below for why this lives here and not in the app.
7. **DNS.** In Cloudflare, an `A` record for `<domain>` (and `www`) to the VPS's IP, proxied (orange cloud).
8. **First admin.** Sign-up is off: accounts are made by an admin from the users page, so the first one is made by
   hand. Connected to WireGuard, from a local checkout with `.env` pointing at production (`DATABASE_URL` at
   `172.30.0.10:5432`, the production `BETTER_AUTH_SECRET`, `NEXT_PUBLIC_URL`, `MAIL_SENDER_ADDRESS`):
   ```sh
   npm run better-auth:create-admin
   ```
   Then set its password from "Forgot password" on the site. Put your local `.env` back afterwards.
9. **Check.** The site opens, signing in works, `https://<domain>/.well-known/workflow/v1/flow` is a 404, Uptime Kuma
   is green.
10. **Close SSH.** Connected to WireGuard, check `ssh root@172.30.0.1` works, then delete the `22/tcp` rule in the
    SCP firewall. Root's password login is now reachable only through the tunnel. Re-add the rule in the SCP, or use
    netcup's VNC console, if you ever need the way back in.

## Releasing

Merge to `main`, then on GitHub: Releases → Draft a new release, a new tag like `v1.2.0`, **Target `main`** (the
form picks the default branch, `develop`; the workflow refuses a release that isn't on `main`), Publish. The `images`
workflow builds `aerionic:1.2.0` and `aerionic-backup:1.2.0` and moves `latest` to them; a pre-release
(`v1.3.0-rc.1`) gets only its own tag. Then in Portainer set the app stack's `APP_VERSION` to `1.2.0` and update the
stack with "Re-pull image". `migrate` applies the new migrations, then the app restarts. Rolling back is setting the
previous version, as long as no migration in between removed something it needs.

Schema changes. Migrations are for production only, one per release; while developing, the database just follows
the schema:

```sh
# in development: change src/lib/server/db/schema, then
npm run drizzle:push       # brings your development database in line with it

# releasing: on the way to main, once for everything since the last release
npm run drizzle:generate   # writes drizzle/NNNN_*.sql against the last release's snapshot; read it, commit it
```

`drizzle:generate` compares the schema with the snapshot of the last migration in `drizzle/meta`, not with a database,
so the release's migration covers every change since then, however many times the schema changed in between. When it
asks whether a column was renamed or replaced, its answer decides whether production keeps that column's data. The
database has nothing drizzle doesn't know about (no functions or triggers), so push and the migrations make the same
database.

## Workflows

Background jobs use the `workflow` package (`src/workflows`): each run is made of steps, retried on their own, and
kept until it's done. In development the runs are stored in `.workflow-data/`; in production, in Postgres
(`WORKFLOW_TARGET_WORLD=@workflow/world-postgres` in the app stack), so they survive restarts and redeploys. Its tables
come from `server/migrate.ts`, with the app's.

- **Startup.** `src/instrumentation.ts` starts the Postgres worker when the server starts, and the nightly jobs
  (`src/workflows/daily`) every day at 3:00 UTC. Add new nightly jobs to `dailyJobs`.
- **Its routes.** The engine delivers work to the app over HTTP, at `/.well-known/workflow/v1/…`, from inside the same
  container (loopback). Those routes have no authentication: anyone reaching them could start steps. The workflow
  docs advise against gating them in Next's middleware (it breaks delivery), so outside requests are refused at the
  proxy instead (step 6 above). Nothing else publishes port 3000, so NPM is the only way in.

## Backups

The `backup` container dumps the database every night at `BACKUP_SCHEDULE` (UTC) to
`s3://<S3_BUCKET>/postgres/<date>.dump(.enc)`, deletes dumps older than `BACKUP_KEEP_DAYS`, and pings
`BACKUP_HEARTBEAT_URL`. In Portainer, the container's Console (or `docker exec` over SSH):

```sh
# a backup now
sh -c '. /etc/backup.env && backup.sh'
# the backups there are
sh -c '. /etc/backup.env && restore.sh --list'
# restore the newest, or a given one; stop the app stack first, start it again after
sh -c '. /etc/backup.env && restore.sh'
sh -c '. /etc/backup.env && restore.sh 2026-11-05T02-00-00Z.dump.enc'
```

Restore one every few months, into a new VPS or a scratch database, to know it works. The dumps hold everything:
the app's tables, the accounts, the workflow engine's runs and the migrations' bookkeeping.

Nginx Proxy Manager's settings aren't backed up: they're the certificate and one proxy host above, a few minutes to
set up again.

## Good to know

- **One app container.** The nightly jobs, the demo incidents kept in the server's memory and the workflow worker
  expect a single instance; don't scale the app service.
- **Demo data.** Incidents handled in the portal live in the server's memory for now, so a restart or a release
  clears them. Accounts are in Postgres and stay.
- **Ports.** The firewall is netcup's, in the SCP: `22/tcp`, `51820/udp`, `80/tcp`, `443/tcp`. Nothing on the VPS
  filters anything, so a rule you forget there is a port genuinely open to the internet. Only wg-easy and Nginx
  Proxy Manager publish ports at all; Portainer, Postgres, the app, the backup container and the ops tools publish
  none, so they're reachable only from the `aerionic` network and over WireGuard no matter what the firewall says —
  including Nginx Proxy Manager's own admin UI on 81.
- **SSH.** Root logs in with a password and `bootstrap.sh` doesn't touch sshd, so once WireGuard works, delete the
  `22/tcp` rule in the SCP firewall: SSH then answers only at 172.30.0.1 (the host, from the VPN), which takes
  password login off the internet entirely. Connect over WireGuard and check `ssh root@172.30.0.1` works *before*
  deleting the rule. If the tunnel ever breaks you re-add the rule in the SCP, or use netcup's VNC console — losing
  WireGuard is not a lockout.
- **The VPS's clone.** `/opt/aerionic` is a blobless, single-branch, sparse clone: the working tree holds `deploy/`
  and nothing else, and no other file's contents are ever downloaded. `git pull` keeps it that way — sparse-checkout
  is saved in the clone. It's only what `bootstrap.sh` runs from; Portainer clones the repository itself for the
  stacks.
- **A new VPS has a new IP.** Update the `A` records in Cloudflare, and `WG_HOST` if it was the IP.
- **Updates.** `bootstrap.sh` turns on automatic security updates. Images: `postgres:18-alpine` gets patch releases
  on re-pull; bump the major version deliberately, with a dump and restore.
