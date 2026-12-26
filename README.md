# SpeedVidDown

A multilingual, mobile-friendly media discovery interface. The static frontend is hosted on GitHub Pages; YouTube search is handled by a Cloudflare Worker so the Google API key is not placed in the public HTML.

## Files
- `index.html` — website interface.
- `worker.js` — Cloudflare Worker search proxy.

## 1. Configure the Cloudflare Worker
1. Create/sign in to a Cloudflare account and open **Workers & Pages**.
2. Create a Worker (for example, `speedviddown-api`).
3. Replace the starter Worker code with the contents of `worker.js`, then deploy.
4. In the Worker settings, add a **Secret** named `YOUTUBE_API_KEY` and paste your Google API key there. Do not put the key in `index.html`, GitHub, screenshots, or chat.
5. The Google key should be restricted to **YouTube Data API v3**. Since the Worker calls Google server-to-server, do not use website-referrer restrictions on this key. Keep it as an API-restricted key and monitor quota.
6. Copy the deployed Worker URL, such as `https://speedviddown-api.<your-subdomain>.workers.dev`.

## 2. Connect the website
In `index.html`, find:

```js
const SEARCH_API_URL = 'PASTE_CLOUDFLARE_WORKER_URL_HERE';
```

Replace the placeholder with your Worker base URL (no trailing slash). Save and upload the updated `index.html` to the root of the GitHub repository.

The Worker currently accepts searches only from `https://espoiretjoie001-dot.github.io`. If the GitHub Pages address changes, update `ALLOWED_ORIGIN` in `worker.js` and redeploy.

## Important limits
YouTube Data API search returns public video metadata and thumbnails; it does not provide downloadable video/audio streams or quality variants. Preview uses the official YouTube embed. Downloads remain limited to direct media files that the user owns or is authorized to download.
