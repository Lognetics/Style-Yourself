# Style Yourself — Luxury Menswear (Abuja)

Premium men's fashion & lifestyle e-commerce front-end.
Tagline: *Getting dressed is usual, why not Style Yourself?*

The deployable static site lives in [`site/`](site/). It's pure HTML/CSS/JS — no build step.

## Local preview
```bash
cd site
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to Vercel
This repo ships a [`vercel.json`](vercel.json) that points Vercel at the `site/` folder,
so it deploys with **zero configuration** — just import the GitHub repo into Vercel and click Deploy.

If Vercel ever asks, use these settings:
- **Framework Preset:** Other
- **Root Directory:** `site`
- **Build Command:** *(none)*
- **Output Directory:** *(leave default)*

## What's inside `site/`
See [`site/README.md`](site/README.md) for the full page list, the product data model
(`site/assets/js/data.js`), the HEIC→JPG image pipeline, how prices were mapped from the
store's screenshots, and the placeholders to replace before going live (contact details +
payment gateway).
