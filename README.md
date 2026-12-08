# Work Horse Tech Limited

Static company website for Work Horse Tech Limited, with a Sanity-powered
content management Studio.

## Website

The site is served from the repository root. For a local preview, run a static
HTTP server from this directory, for example:

```powershell
python -m http.server 4173
```

The Apache `.htaccess` file provides the fallback needed for direct loads of
nested website routes.

## Sanity Studio

Studio source and setup instructions are in [`studio/`](./studio/README.md).
The Studio uses local environment settings; copy `studio/.env.example` to
`studio/.env`, set the Sanity project ID and dataset, then run:

```powershell
cd studio
npm install
npm run dev
```

To build the self-hosted Studio for the site's `/studio` path, run
`npm run build:self-hosted` from `studio/`. The generated `studio/dist/` output
is intentionally ignored by Git; deploy its contents separately to the host.

The website's Sanity project and dataset identifiers are public read
configuration. Never put a Sanity write token or other credentials in website
files or commit local `.env` files.

## Deployment

Upload the website files and folders from the repository root to the web
document root. For a self-hosted Studio, build it as described above and copy
the generated files into the host's `studio/` directory. Keep the Apache
rewrite rules (or configure equivalent route fallbacks) enabled.
