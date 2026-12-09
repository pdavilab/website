# Personal Website Build Plan

## Objective
Create a minimalist, text-first personal website (similar to [Paul Graham’s site](https://www.paulgraham.com/)) with slightly more modern aesthetics:
- Blue tones for color scheme.
- Simple navigation.
- Easy to maintain (primarily text-based content).
- No heavy frameworks; plain HTML + CSS (or Markdown -> static site generator).

---

## Steps

### 1. Structure
- **Homepage**: Short introduction, links to sections.
- **Navigation**: Simple top or side nav with links:
  - Home
  - Essays / Posts
  - About
  - Contact
- **Content Pages**: Each essay/post as a separate page with clean typography.

### 2. Tech Stack
- Use **Markdown for writing content** (easiest to maintain).
- Use a **static site generator (SSG)** like:
  - [Jekyll](https://jekyllrb.com/) (GitHub Pages native).
  - [Hugo](https://gohugo.io/) (fast, Markdown-based).
- Deploy on **GitHub Pages** or **Netlify** (free + simple).

### 3. Design
- **Typography**: Serif font for body text, sans-serif for headers.
- **Colors**: 
  - Background: white (#ffffff).
  - Links + highlights: blue tones (#1e3a8a, #3b82f6).
  - Text: dark gray/black (#111111).
- **Layout**: 
  - Max width ~650px for readability.
  - Centered column of text.
- **Navigation Bar**:
  - Minimal, text-only.
  - Blue hover effects.

### 4. Content Workflow
- Write essays/posts in Markdown (`/content/essays/essay-title.md`).
- Metadata (title, date) at top of file.
- Build site with SSG → generates static HTML.
- Commit + push → auto-deploy.

### 5. Pages to Include
- **Home**: Short welcome message, latest essays linked.
- **Essays/Posts**: List of links (chronological).
- **About**: Bio, background.
- **Contact**: Email or simple form.

### 6. Enhancements (Optional)
- RSS feed for essays.
- Search (optional, can skip for minimalism).
- Responsive design (simple mobile view).
- Light CSS animations for hover states.

---

## Hosting (decided 2026-12-09)
- Source: `pdavilab/website` on GitHub, **public**. Every pushed branch, commit and PR is readable by anyone, so only work that is ready to go live is pushed. Drafts stay on the hub, in `personal/Writing/` or uncommitted in `src/`.
- History starts at a single commit on 2026-12-09; the local history before it holds an email alias that was retired, and is never pushed.
- Deploy: `.github/workflows/deploy.yml` builds on every push to `main` and publishes only the built HTML, CSS and assets, never `src/` or any `.md`.
- Domain: registered at Squarespace Domains (expires 2027-09-12). The Squarespace website plan lapsed and is not renewed. DNS: the four GitHub Pages A records (185.199.108.153 to 185.199.111.153) on `@`, and `www` CNAME `pdavilab.github.io`.
- Agents push with a fine-grained `pdavilab` token limited to this repo (`gh auth token --user pdavilab`, wired as this repo's credential helper). Pato merges to `main`, which publishes.

## Definition of Done
- Static site is live at personal domain (e.g., `yourname.com`).
- Homepage, Essays, About, Contact fully working.
- Minimalist design with blue tones, readable text.
- Adding new essays requires only creating a Markdown file.
