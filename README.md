# Saaf Hawa Guide

A static content site about indoor air quality in India, earning from Amazon.in affiliate links (and later AdSense). A scheduled Claude task adds one researched guide per week; GitHub Actions builds and deploys to GitHub Pages.

- `content/` : guides in Markdown. Affiliate shortcode: `[[amazon:search words|Link text]]`
- `static/pages/` : fixed pages and the CADR calculator tool
- `site.config.json` : site name, URL, Amazon tag, AdSense client id
- `topics.md` : the writer's queue
- `AUTOMATION.md` : the writer's rules

Build locally: `npm install && npm run build`, output in `dist/`.

## One-time setup
1. Create a GitHub repo and push this folder to `main`.
2. Repo Settings → Pages → Source: **GitHub Actions**.
3. Sign up at affiliate-program.amazon.in, then put your tracking id in `site.config.json` → `amazonTag`.
4. (Optional) Buy a domain, add it in Pages settings, and update `url`.
5. Once the site has traffic and ~20+ guides, apply for AdSense and fill in `adsenseClient`.
