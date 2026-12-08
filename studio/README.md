# Work Horse Tech Sanity Studio

The Studio manages services, case studies, project/gallery images, and published blog posts. Website visitors cannot edit content; editing requires signing in to Sanity.

## Create and connect the project

The website and Studio are configured for project `dsre8uo5` and dataset `production`. The static site reads the public dataset and contains no write token.

The Sanity CLI must be signed into an account with editor access to this project. After signing in, run `sanity datasets list --project dsre8uo5` from this folder to verify access. The dataset must allow public reads for the website integration.

From this folder, run `npm install` and `npm run dev` to open the Studio locally. The Sanity-hosted Studio is at [workhorse-tech-limited.sanity.studio](https://workhorse-tech-limited.sanity.studio/).

## Self-host at `/studio`

Run `npm run build:self-hosted` from this folder. This creates a static Studio build in `studio/dist` configured for the `/studio` URL path without changing the Sanity-hosted Studio. The build includes an Apache `.htaccess` fallback for Studio routes and prefixes Studio assets with `/studio/`.

Copy the **contents** of `studio/dist` into the website host's `studio` directory. This makes the Studio available at `https://www.workhorse.com.ng/studio/`. Preserve the generated `static` directory and `.htaccess`; the host must support Apache rewrite rules (or an equivalent fallback to `/studio/index.html`). Do not deploy the source folder or `node_modules`.

## Import current website content

The one-time import script reads the existing services, case studies, and blog posts from `index.html`, uploads their local images, and creates the matching Sanity documents.

1. Provide an editor API token through the local `SANITY_API_TOKEN` environment variable. Never put it in website code or commit it.
2. Run `npm run import:legacy` from this folder.
3. Review the imported documents in Studio. Imported blog posts are published; new posts are drafts until **Published on website** is enabled.

The importer uses stable document IDs and can be rerun to update the imported documents. It uploads images to Sanity and retains existing website assets.
