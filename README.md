# Tide & Kook Wedding Landing Page

Netlify-ready wedding landing page with:

- countdown to 25 July 2026 at 10:00 AM Bangkok time
- bundled gallery photos
- shared guest wishes via a Netlify Function and Netlify Blobs

## Deploy on Netlify

Use Git-based deploy or Netlify CLI so the serverless function is deployed.

Build settings:

- Base directory: `Desktop/google_flow/Tide/wedding-landing`
- Build command: `npm run build`
- Publish directory: `.`
- Functions directory: `netlify/functions`

Local checks:

```bash
npm install
npm run check
```

Local Netlify preview:

```bash
npm run dev
```

The wish form falls back to browser local storage when opened directly from the
filesystem. On Netlify, wishes are stored in the `wedding-wishes` Blob store and
shared across visitors.
