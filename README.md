# Fallout 2 Melee Builds — self-hosted static site

A small, self-contained static site (5 build pages + an extended run guide),
served in English and Polish with automatic browser-language detection and a
manual **EN | PL** switcher. No database, no PHP — just HTML/CSS/JS behind your
existing nginx + Cloudflare.

## What's in here

```
Fallout2/
├─ site/                      ← the deployable web root
│  ├─ index.html              ← root: auto-redirects to /en or /pl by browser language
│  ├─ assets/
│  │  └─ site.js              ← injects the EN|PL switcher + walkthrough link on every page
│  ├─ en/                     ← English pages
│  │  ├─ index.html
│  │  ├─ build1_unarmed_slayer.html
│  │  ├─ build2_melee_bruiser.html
│  │  ├─ build3_nogifted.html
│  │  ├─ build4_slayer_nocrit.html
│  │  ├─ build5_power_armor_rush.html
│  │  └─ build5_ghost_guide.html
│  └─ pl/                     ← Polish pages (same filenames)
├─ docker-compose.yml         ← nginx:alpine serving ./site on 127.0.0.1:8085
├─ nginx-static.conf          ← config for the container above
└─ nginx-reverse-proxy.conf   ← server block for YOUR host nginx (fallout2.swwojeff.online)
```

Only the `site/` folder + `docker-compose.yml` + `nginx-static.conf` need to go
on the server. The reverse-proxy block goes into your existing nginx.

## How the languages work

- `site/index.html` reads `navigator.language`; `pl*` → `/pl/`, everything else
  → `/en/`. The choice is remembered in `localStorage`, so a manual pick sticks.
- Every content page loads `../assets/site.js`, which draws a small fixed control
  in the top-right: **📖 Walkthrough** (link to the lemmings19 guide) and an
  **EN / PL** switcher that jumps to the same page in the other language.
- Prefer no JavaScript for detection? See the optional `map $http_accept_language`
  block at the bottom of `nginx-reverse-proxy.conf`.

## Deploy (5 steps)

1. **Copy** `site/`, `docker-compose.yml` and `nginx-static.conf` to your server,
   e.g. `/opt/fallout2-docs/`.

2. **Start the container:**
   ```bash
   cd /opt/fallout2-docs
   docker compose up -d
   # sanity check on the host:
   curl -I http://127.0.0.1:8085/en/index.html   # expect: 200 OK
   curl -I http://127.0.0.1:8085/                 # expect: 200 (then JS redirects)
   ```

3. **Add the reverse-proxy server block.** Copy `nginx-reverse-proxy.conf` into
   your host nginx (e.g. `/etc/nginx/sites-available/fallout2.swwojeff.online`,
   then symlink into `sites-enabled/`, or drop it in `conf.d/`). Point the two
   `ssl_certificate*` lines at the cert you already use for `swoojeff.online`
   (a Cloudflare **Origin Certificate** is ideal). Then:
   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```

4. **Cloudflare DNS + TLS:**
   - **DNS:** add a record for the `fallout` subdomain pointing at your server
     — `A fallout → <your-server-IP>` (or a `CNAME fallout → swoojeff.online`).
     Leave it **Proxied** (orange cloud) so Cloudflare fronts and caches it.
   - **SSL/TLS mode:** use **Full (Strict)** with the Origin Certificate on nginx
     (matches best practice; reuse whatever mode your main domain already uses).
   - `fallout2.swwojeff.online` is a first-level subdomain, so it's covered by
     Cloudflare's free universal SSL — no extra cert needed on the edge.

5. **Test:** open `https://fallout2.swwojeff.online` — a Polish browser lands on
   `/pl/`, everyone else on `/en/`, and the top-right **EN | PL** switch flips
   between them.

## Updating content

Edit the files under `site/en` and `site/pl` and re-sync them to the server.
Because the volume is mounted read-only into the running container, changes
appear immediately (HTML is served `no-cache` at the origin). If Cloudflare
caches an old copy, purge that URL (or the whole zone) in the Cloudflare
dashboard, or add a Cache Rule that bypasses cache for `*.html`.

## Alternative: shared docker network instead of a published port

If your reverse proxy is itself a container (e.g. nginx-proxy, Traefik, or your
own nginx in Docker), delete the `ports:` block in `docker-compose.yml`,
uncomment the `networks:` blocks, attach both to the same external network, and
`proxy_pass http://fallout2-docs:80;` instead of `127.0.0.1:8085`.

## Credit

Build advice references **The Nearly Ultimate Fallout 2 Guide** by lemmings19 —
<https://lemmings19.github.io/fallout-2-walkthrough/> — linked from every page.

