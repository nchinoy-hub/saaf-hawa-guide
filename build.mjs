// Zero-config static site builder: content/*.md -> dist/
// Front matter: --- title, description, date (YYYY-MM-DD), category ---
// Affiliate shortcode in markdown: [[amazon:search words|Link text]]
import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

const root = path.dirname(new URL(import.meta.url).pathname);
const cfg = JSON.parse(fs.readFileSync(path.join(root, "site.config.json"), "utf8"));
const out = path.join(root, "dist");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function parse(file) {
  const raw = fs.readFileSync(file, "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter`);
  const meta = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"|"$/g, "");
  }
  for (const k of ["title", "description", "date"]) if (!meta[k]) throw new Error(`${file}: missing ${k}`);
  meta.slug = path.basename(file, ".md");
  meta.body = m[2];
  return meta;
}

function affiliate(md) {
  return md.replace(/\[\[amazon:([^|\]]+)(?:\|([^\]]+))?\]\]/g, (_, q, text) => {
    const url = `https://www.amazon.in/s?k=${encodeURIComponent(q.trim())}&tag=${encodeURIComponent(cfg.amazonTag)}`;
    return `<a class="aff" href="${url}" rel="sponsored nofollow noopener" target="_blank">${esc(text || "Check prices on Amazon.in")} →</a>`;
  });
}

const adsense = cfg.adsenseClient
  ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(cfg.adsenseClient)}" crossorigin="anonymous"></script>`
  : "";

function page({ title, description, body, canonical }) {
  const fullTitle = title === cfg.name ? title : `${title} | ${cfg.name}`;
  return `<!doctype html>
<html lang="en-IN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(cfg.url + canonical)}">
<link rel="stylesheet" href="/style.css">
${adsense}
</head><body>
<header class="site"><a class="brand" href="/">${esc(cfg.name)}</a>
<nav><a href="/best-air-purifiers-under-10000-india/">Best under ₹10k</a><a href="/tools/purifier-size-calculator/">Size calculator</a><a href="/articles/">All guides</a><a href="/about/">About</a></nav></header>
<main>${body}</main>
<footer class="site"><p>As an Amazon Associate we earn from qualifying purchases. This never changes what we recommend. <a href="/disclosure/">Disclosure</a> · <a href="/privacy/">Privacy</a></p>
<p>© ${new Date().getFullYear()} ${esc(cfg.name)}. General information, not medical advice.</p></footer>
</body></html>`;
}

// Supports hosting under a sub-path (e.g. username.github.io/repo)
const base = new URL(cfg.url).pathname.replace(/\/$/, "");
function write(rel, html) {
  if (rel.endsWith(".html")) html = html.replace(/(href|src)="\/(?!\/)/g, `$1="${base}/`);
  const p = path.join(out, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
}

// Articles
const articles = fs.readdirSync(path.join(root, "content"))
  .filter((f) => f.endsWith(".md"))
  .map((f) => parse(path.join(root, "content", f)))
  .filter((a) => a.draft !== "true")
  .sort((a, b) => b.date.localeCompare(a.date));

const card = (a) => `<li><a href="/${a.slug}/"><strong>${esc(a.title)}</strong></a><br><span class="muted">${esc(a.description)}</span></li>`;

const ROUNDUP = "best-air-purifiers-under-10000-india";
const roundupCta = `<p class="cta"><strong>Short on time?</strong> See our <a href="/${ROUNDUP}/">best air purifiers under ₹10,000</a>, picked by room size.</p>`;

for (const a of articles) {
  const html = marked.parse(affiliate(a.body));
  const related = articles.filter((x) => x.slug !== a.slug).slice(0, 3).map(card).join("");
  const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.description, datePublished: a.date, dateModified: a.updated || a.date });
  write(`${a.slug}/index.html`, page({
    title: a.title, description: a.description, canonical: `/${a.slug}/`,
    body: `<article><p class="muted">${esc(a.category || "Guide")} · Updated ${esc(a.updated || a.date)}</p><h1>${esc(a.title)}</h1>${a.slug === ROUNDUP ? "" : roundupCta}${html}
<p><a class="share" href="https://wa.me/?text=${encodeURIComponent(a.title + " " + cfg.url + "/" + a.slug + "/")}" target="_blank" rel="noopener">Share on WhatsApp</a></p></article>
<script type="application/ld+json">${ld}</script>
<aside><h2>Keep reading</h2><ul class="list">${related}</ul></aside>`,
  }));
}

write("articles/index.html", page({ title: "All guides", description: `Every guide on ${cfg.name}.`, canonical: "/articles/", body: `<h1>All guides</h1><ul class="list">${articles.map(card).join("")}</ul>` }));

write("index.html", page({
  title: cfg.name, description: cfg.tagline, canonical: "/",
  body: `<section class="hero"><h1>${esc(cfg.tagline)}</h1>
<p>Plain-language guides on air purifiers, AQI and masks for Indian homes, written to help you spend less and breathe better.</p>
<p><a class="btn" href="/best-air-purifiers-under-10000-india/">Best purifiers under ₹10,000</a> <a class="btn" href="/tools/purifier-size-calculator/">Size calculator</a></p></section>
<h2>Latest guides</h2><ul class="list">${articles.slice(0, 10).map(card).join("")}</ul>`,
}));

// Static pages (raw HTML bodies in static/pages/*.html, first line = <!-- title | description -->)
const pagesDir = path.join(root, "static", "pages");
for (const f of fs.readdirSync(pagesDir)) {
  const raw = fs.readFileSync(path.join(pagesDir, f), "utf8");
  const [, title, description] = raw.match(/^<!--\s*(.*?)\s*\|\s*(.*?)\s*-->/);
  const route = f.replace(/\.html$/, "").replace(/__/g, "/");
  write(`${route}/index.html`, page({ title, description, canonical: `/${route}/`, body: raw }));
}

fs.copyFileSync(path.join(root, "static", "style.css"), path.join(out, "style.css"));

// SEO files
const urls = ["/", "/articles/", ...articles.map((a) => `/${a.slug}/`), ...fs.readdirSync(pagesDir).map((f) => `/${f.replace(/\.html$/, "").replace(/__/g, "/")}/`)];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${cfg.url}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${cfg.url}/sitemap.xml\n`);
write("llms.txt", `# ${cfg.name}\n\n> ${cfg.tagline}\n\n${articles.map((a) => `- [${a.title}](${cfg.url}/${a.slug}/): ${a.description}`).join("\n")}\n`);

console.log(`Built ${articles.length} articles -> dist/`);
