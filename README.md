# Orbis Website

The website for **Orbis Software Solution and Technology**, served at `https://orbissolutionscom.org` via Cloudflare Workers Static Assets (`wrangler.jsonc`).

## Structure

- `index.html` — English homepage
- `ar/index.html` — Arabic homepage (RTL)
- `ar/grantira/index.html` — Grantira (law office management) Arabic landing page
- `ar/clinic/index.html` — Orbis Clinic Suite (dental clinic management) Arabic landing page
- `clinic/index.html` — Orbis Clinic Suite English landing page
- `ar/clinic/tutorials/index.html` — Unlisted (`noindex`) onboarding video portal for subscribed doctors
- `assets/css/orbis.css` — Shared editorial light design system (LTR & RTL logical CSS)
- `assets/js/orbis.js` — Shared zero-dependency interactions (mobile drawer, accessible galleries, lightbox, digit normalization)
- `assets/work/` — WebP product screenshots
- `assets/video/clinic-intro.mp4` — Clinic Suite introduction video (served directly in `/ar/clinic/` and `/clinic/`)

## Local preview

```bash
python3 -m http.server 8765
```

Then open `http://localhost:8765/`.
