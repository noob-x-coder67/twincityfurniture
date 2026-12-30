# 10 · Deploying the showroom demo

## Reproduce the local build

Use Node.js 24 and the checked-in npm lockfile. From the repository root, run:

```sh
npm ci
npm run lint
npm run build
npx playwright install chromium
npm test
```

If Chromium is already installed, set `TCF_CHROMIUM` to its executable path before running the browser suite. Run `npm run preview -- --port 5173 --strictPort` to inspect the built files on loopback. Use `npm run dev -- --port 5173 --strictPort` while editing. The tests start their own preview instance on port 48113.

## Static preview settings

On Vercel, the root `vercel.json` selects the Vite framework and the `dist` output directory. Clean URLs serve the collection and seeded product pages. Rewrites let the planner, quote, staff and browser-local product routes open directly or reload with their query parameters intact. [Vite routing on Vercel](https://vercel.com/docs/frameworks/frontend/vite#using-vite-to-make-spas)

For an approved Cloudflare Pages preview, use this repository as the project root, `npm run build` as the build command and `dist` as the publish folder. The Pages host serves the generated extensionless collection and product pages and uses its SPA fallback for routes including `/planner`, `/quote`, and `/demo/enquiries`. Keep the top level free of `404.html` to preserve that fallback. [Cloudflare Pages route and fallback documentation](https://developers.cloudflare.com/pages/configuration/serving-pages/)

Check that the deployed preview requires the intended access controls. The sample staff experience uses the same static build and browser-local data as the storefront. The staff sign-in uses public demo credentials and a browser session. It provides no server-side authentication or private data storage. Use this build for sample records and keep any private review origin behind access controls.

The build emits titles, descriptions, local Open Graph image paths and a favicon. HTML carries `noindex,nofollow,noarchive`, and `public/_headers` includes the corresponding response directive for Pages. `robots.txt` permits crawlers to read those directives. Before a separately approved public launch, configure the approved absolute host for canonical links and Open Graph URLs, publish a sitemap of verified public products, and keep staff and private workflows excluded from indexing.

Test fresh entry and refresh on `/collections/living`, `/products/arc-lounge-chair`, `/planner`, `/quote`, and `/demo/quotations`. Check the output folder for optimized runtime media and built assets. Design books, recordings, source and test output live outside `dist`.

## Production data and access

The demo records are held under a versioned key in browser storage. Requests and staff quotations share one origin and one browser profile. An explicit reset clears showroom demo changes and restores the sample records. A separate authenticated service and validated real catalogue are required for live customer information, staff permissions, enquiries and durable business records. See the [production architecture](06-architecture.md#future-production-boundary).
