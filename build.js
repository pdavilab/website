const fs = require('fs-extra');
const path = require('path');
const { marked } = require('marked');
const matter = require('gray-matter');
const chokidar = require('chokidar');

// Configuration
const config = {
  srcDir: './src',           // essays, one Markdown file each
  booksDir: './src/books',   // book notes, one Markdown file each
  pagesDir: './src/pages',   // the words on Home, About and Contact
  outputDir: './essays',
  homeItems: 6,              // essays and books listed on the homepage

  // Site metadata. RSS requires absolute URLs, so siteUrl must be the real
  // origin the site is served from.
  siteUrl: 'https://pdavilab.com',
  siteTitle: 'Patricio Davila - Essays',
  siteDescription: 'Essays on technology, life, and building things that matter.'
};

// The menu, in order. The RSS link is added after these.
const menu = [
  ['home', 'Home', 'index.html'],
  ['essays', 'Essays', 'essays.html'],
  ['books', 'Books', 'books.html'],
  ['about', 'About', 'about.html'],
  ['contact', 'Contact', 'contact.html']
];

marked.use({
  gfm: true,
  tokenizer: {
    // Email addresses stay plain text: no mailto links.
    url(src) {
      const match = this.rules.inline.url.exec(src);
      return match && match[2] === '@' ? undefined : false;
    }
  }
});

// --- Helpers ---------------------------------------------------------------

// Escapes text for HTML and for the feed
function escape(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(dateString) {
  const date = new Date(dateString);
  if (!dateString || isNaN(date.getTime())) return 'Unknown date';

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC' // frontmatter dates are calendar dates, not local instants
  });
}

// RFC 822, which is what RSS requires
function formatRssDate(dateString) {
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? new Date().toUTCString() : date.toUTCString();
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Reads every .md file in a folder, newest first. Files starting with _ are
// templates and are skipped.
async function readFolder(dir) {
  const files = (await fs.readdir(dir)).filter(f => f.endsWith('.md') && !f.startsWith('_'));
  const entries = [];

  for (const file of files) {
    const { data, content } = matter(await fs.readFile(path.join(dir, file), 'utf8'));
    if (!data.title) throw new Error(`${path.join(dir, file)} has no title`);

    const slug = data.slug || slugify(data.title);
    const twin = entries.find(e => e.slug === slug);
    if (twin) throw new Error(`${twin.file} and ${file} share the address "${slug}"`);

    entries.push({ ...data, file, slug, content, html: marked.parse(content) });
  }

  return entries.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// --- The frame every page shares -------------------------------------------

// `section` marks the menu item; `root` is '../' for pages inside essays/
function layout({ title, section, main, root = '' }) {
  const links = menu
    .map(([id, label, href]) => `<a href="${root}${href}"${id === section ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('\n    ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="${root}styles.css">
  <link rel="icon" type="image/png" href="${root}assets/icon.png">
  <link rel="alternate" type="application/rss+xml" title="${escape(config.siteTitle)}" href="${root}rss.xml">
  <script src="${root}theme.js"></script>
</head>
<body>
<div class="page">
  <a class="name" href="${root}index.html">Patricio Davila</a>
  <nav aria-label="Main">
    ${links}
    <a href="${root}rss.xml">RSS</a>
  </nav>

  <main>
${main}
  </main>

  <footer>
    <span>© ${new Date().getFullYear()} Patricio Davila</span>
    <button id="theme" type="button" hidden>Dark background</button>
  </footer>
</div>
</body>
</html>
`;
}

// --- Pages -----------------------------------------------------------------

function excerptOf(essay) {
  return essay.excerpt || essay.content.trim().substring(0, 150) + '...';
}

function essayItem(essay, { date = false } = {}) {
  return `<li>
        <a href="essays/${essay.slug}.html">${escape(essay.title)}</a>
        <p>${date ? `${formatDate(essay.date)}. ` : ''}${escape(excerptOf(essay))}</p>
      </li>`;
}

function bookItem(book, page = 'books.html') {
  return `<li><a href="${page}#${book.slug}">${escape(book.title)}</a><p>${escape(book.author)}</p></li>`;
}

function homePage(intro, essays, books) {
  const shownEssays = essays.slice(0, config.homeItems);
  const shownBooks = books.slice(0, config.homeItems);
  const all = (items, shown, href, label) =>
    items.length > shown.length ? `\n      <p><a href="${href}">${label}</a></p>` : '';

  const newest = essays[0]
    ? `\n    <p class="new"><b>New:</b> <a href="essays/${essays[0].slug}.html">${escape(essays[0].title)}</a></p>`
    : '';

  return layout({
    title: 'Patricio Davila',
    section: 'home',
    main: `    <div class="intro">
      <div>
        <h1>${escape(intro.title)}</h1>
        ${intro.html.trim()}
      </div>
      <img src="assets/duck.webp" alt="Drawing of a mandarin duck" width="360" height="244">
    </div>${newest}

    <div class="two">
    <section>
      <h2>Essays</h2>
      <ul class="links">
      ${shownEssays.map(e => essayItem(e)).join('\n      ')}
      </ul>${all(essays, shownEssays, 'essays.html', 'All essays')}
    </section>
    <section>
      <h2>Books</h2>
      <ul class="links short">
      ${shownBooks.map(b => bookItem(b)).join('\n      ')}
      </ul>${all(books, shownBooks, 'books.html', 'All books')}
    </section>
    </div>`
  });
}

function essaysPage(essays) {
  return layout({
    title: 'Essays - Patricio Davila',
    section: 'essays',
    main: `    <h1>Essays</h1>
    <p class="lead">Thoughts on technology, building, and life. Listed chronologically, newest first.</p>
    <ul class="links">
      ${essays.map(e => essayItem(e, { date: true })).join('\n      ')}
    </ul>`
  });
}

function essayPage(essay) {
  return layout({
    title: `${escape(essay.title)} - Patricio Davila`,
    section: 'essays',
    root: '../',
    main: `    <article>
      <h1>${escape(essay.title)}</h1>
      <p class="date">${formatDate(essay.date)}</p>
      <div class="prose">
${essay.html}
      </div>
    </article>
    <p class="back"><a href="../essays.html">Back to Essays</a></p>`
  });
}

function booksPage(books) {
  // Each note sits under its book's own h2, so its headings go one level down
  const demote = html => html.replace(/<(\/?)h([2-5])\b/g, (_, slash, n) => `<${slash}h${Number(n) + 1}`);

  return layout({
    title: 'Books - Patricio Davila',
    section: 'books',
    main: `    <h1>Books</h1>
    <p class="lead">Books that have shaped my thinking, changed my perspective, or simply provided great insights. Each recommendation comes with my thoughts on why it's worth your time.</p>
    <ul class="links short">
      ${books.map(b => bookItem(b, '')).join('\n      ')}
    </ul>
${books.map(b => `
    <section class="book" id="${b.slug}">
      <h2>${escape(b.title)}</h2>
      <p class="date">${escape(b.author)}</p>
      <div class="prose">
${demote(b.html)}
      </div>
    </section>`).join('\n')}`
  });
}

function textPage(page, section) {
  return layout({
    title: `${escape(page.title)} - Patricio Davila`,
    section,
    main: `    <h1>${escape(page.title)}</h1>
    <div class="prose">
${page.html}
    </div>`
  });
}

function rssFeed(essays) {
  const items = essays
    .map(essay => {
      const url = escape(`${config.siteUrl}/essays/${essay.slug}.html`);
      return `    <item>
      <title>${escape(essay.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escape(excerptOf(essay))}</description>
      <pubDate>${formatRssDate(essay.date)}</pubDate>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(config.siteTitle)}</title>
    <link>${config.siteUrl}/</link>
    <description>${escape(config.siteDescription)}</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${config.siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}

// --- Build -----------------------------------------------------------------

async function build() {
  try {
    const essays = await readFolder(config.srcDir);
    const books = await readFolder(config.booksDir);
    const pages = Object.fromEntries((await readFolder(config.pagesDir)).map(p => [p.file, p]));
    for (const file of ['home.md', 'about.md', 'contact.md']) {
      if (!pages[file]) throw new Error(`${config.pagesDir}/${file} is missing`);
    }

    await fs.ensureDir(config.outputDir);
    for (const essay of essays) {
      await fs.writeFile(path.join(config.outputDir, `${essay.slug}.html`), essayPage(essay));
    }
    await fs.writeFile('./index.html', homePage(pages['home.md'], essays, books));
    await fs.writeFile('./essays.html', essaysPage(essays));
    await fs.writeFile('./books.html', booksPage(books));
    await fs.writeFile('./about.html', textPage(pages['about.md'], 'about'));
    await fs.writeFile('./contact.html', textPage(pages['contact.md'], 'contact'));
    await fs.writeFile('./rss.xml', rssFeed(essays));

    console.log(`✅ Built ${essays.length} essays, ${books.length} books and ${Object.keys(pages).length} pages`);
  } catch (error) {
    console.error('❌ Build failed:', error.message);
    process.exitCode = 1; // stops the deploy, so a broken build never publishes
  }
}

// Watch mode for development
function startWatcher() {
  console.log('👀 Watching src/ for changes...\n');
  chokidar
    .watch(['./src/*.md', './src/books/*.md', './src/pages/*.md'], { ignoreInitial: true })
    .on('all', () => build());
  build();
}

const args = process.argv.slice(2);
if (args.includes('--watch') || args.includes('-w')) {
  startWatcher();
} else {
  build();
}
