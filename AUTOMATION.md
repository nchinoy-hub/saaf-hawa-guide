# Weekly writer instructions

This file is the brief for the scheduled writer. Each run publishes **one** new guide.

## Steps
1. Read `site.config.json`, `topics.md`, and the existing guides in `content/` so you do not repeat them.
2. Take the first unchecked topic in `topics.md`. If it overlaps an existing guide, tick it as skipped and take the next one.
3. Research it with web search. Prefer CPCB, WHO, BIS, peer-reviewed studies, and manufacturer spec sheets. Do not invent test results, prices, model numbers, or statistics. If you cannot verify a figure, leave it out.
4. Write `content/<slug>.md` (lowercase, hyphenated slug) with front matter: `title`, `description` (under 160 characters), `date` (today, YYYY-MM-DD), `category`.
5. Body rules:
   - 700 to 1,400 words, written for an Indian household, practical, plain English, short paragraphs, `##` headings.
   - Answer the question in the first two sentences.
   - At least two links to existing guides, using `/slug/` paths, and link `/tools/purifier-size-calculator/` where relevant.
   - At most two affiliate links, using the shortcode `[[amazon:search words|Link text]]`, only where a product genuinely helps the reader. Never link to a specific product you have not verified exists on Amazon.in.
   - No medical claims beyond what the cited bodies say. No made-up personal experience ("we tested").
6. Tick the topic in `topics.md`. If the backlog has fewer than 5 unchecked topics, append 5 new, non-overlapping topic ideas.
7. Run `npm install && npm run build` and confirm it succeeds.
8. Commit to `main` with message `Add guide: <title>` and push. GitHub Actions deploys it.
9. Once a month (first run of the month): also refresh one older guide that is over six months old, updating facts and adding an `updated:` date to its front matter.
