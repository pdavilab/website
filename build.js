const fs = require('fs-extra');
const path = require('path');
const { marked } = require('marked');
const matter = require('gray-matter');
const chokidar = require('chokidar');

// Configuration
const config = {
  srcDir: './src',
  booksDir: './src/books',
  outputDir: './essays',
  templatesDir: './templates',
  booksPerPage: 3, // Number of books per page

  // Site metadata. RSS requires absolute URLs, so siteUrl must be the real
  // origin the site is served from — update it when you point a domain here.
  siteUrl: 'https://pdavilab.github.io',
  siteTitle: 'Patricio Davila - Essays',
  siteDescription: 'Essays on technology, life, and building things that matter.'
};

// HTML template for essays
const essayTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{title}} - Patricio Davila</title>
  <link rel="stylesheet" href="../styles.css">
</head>
<body>
  <!-- Navigation -->
  <nav>
    <a href="../index.html">Home</a>
    <a href="../essays.html">Essays</a>
    <a href="../books.html">Books</a>
    <a href="../about.html">About</a>
    <a href="../contact.html">Contact</a>
  </nav>

  <!-- Article -->
  <h1>{{title}}</h1>
  
  <div class="article-meta">
    Published {{date}}
  </div>

  <div class="article-content">
    {{content}}
  </div>

  <!-- Back navigation -->
  <div class="back-nav">
    <a href="../essays.html">← Back to Essays</a>
  </div>

  <!-- Footer -->
  <footer>
    <p>© 2026 Patricio Davila · chanel.uptight970@passinbox.com · <a href="https://tukanmx.com" target="_blank">Tukan</a> · <a href="/rss.xml">RSS</a></p>
  </footer>
</body>
</html>`;

// HTML template for books page
const booksPageTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Books - Patricio Davila</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <!-- Navigation -->
  <nav>
    <a href="index.html">Home</a>
    <a href="essays.html">Essays</a>
    <a href="books.html" class="current">Books</a>
    <a href="about.html">About</a>
    <a href="contact.html">Contact</a>
  </nav>

  <!-- Main Content -->
  <div class="page-header">
    <h1 id="top">Books</h1>
    <button onclick="toggleBookNav()" class="nav-toggle-btn">📚 Quick Navigation</button>
  </div>
  
  <p class="intro-paragraph">
    Books that have shaped my thinking, changed my perspective, or simply provided great insights. 
    Each recommendation comes with my thoughts on why it's worth your time.
  </p>

  {{pageInfo}}
  
  <div class="book-nav-sidebar" id="bookNavSidebar">
    <div class="book-nav-header">
      <h3>All Books</h3>
      <button onclick="toggleBookNav()" class="nav-close-btn">×</button>
    </div>
    <div class="book-nav-list">
      {{tableOfContents}}
    </div>
  </div>

  <div class="book-nav-overlay" id="bookNavOverlay" onclick="toggleBookNav()"></div>

  <!-- Book Recommendations -->
  <div class="book-list">
    {{books}}
  </div>

  <!-- Pagination -->
  {{pagination}}

  <!-- JavaScript for navigation -->
  <script>
    function toggleBookNav() {
      const sidebar = document.getElementById('bookNavSidebar');
      const overlay = document.getElementById('bookNavOverlay');
      const isOpen = sidebar.classList.contains('open');
      
      if (isOpen) {
        sidebar.classList.remove('open');
        overlay.classList.remove('open');
        document.body.style.overflow = '';
      } else {
        sidebar.classList.add('open');
        overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    }
  </script>

  <!-- Footer -->
  <footer>
    <p>© 2026 Patricio Davila · chanel.uptight970@passinbox.com · <a href="https://tukanmx.com" target="_blank">Tukan</a> · <a href="/rss.xml">RSS</a></p>
  </footer>
</body>
</html>`;

// Configure marked for better HTML output
marked.setOptions({
  breaks: false,
  gfm: true,
  headerIds: false,
  mangle: false
});

// Function to convert markdown to HTML
function convertMarkdownToHtml(markdownContent, metadata) {
  const htmlContent = marked(markdownContent);
  
  return essayTemplate
    .replace('{{title}}', metadata.title || 'Untitled')
    .replace('{{title}}', metadata.title || 'Untitled') // Replace both instances
    .replace('{{date}}', formatDate(metadata.date) || 'Unknown date')
    .replace('{{content}}', htmlContent);
}

// Function to format date
function formatDate(dateString) {
  if (!dateString) return 'Unknown date';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Unknown date';

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC' // frontmatter dates are calendar dates, not local instants
  });
}

// Function to generate URL-friendly filename
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Function to XML-escape text before it goes into the feed
function escapeXml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Function to format a date as RFC 822, which is what RSS requires
function formatRssDate(dateString) {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return new Date().toUTCString();
  return date.toUTCString();
}

// Function to generate rss.xml from the essay list
async function generateRssFeed(essays) {
  const sorted = essays
    .slice()
    .sort((a, b) => new Date(b.metadata.date) - new Date(a.metadata.date));

  const items = sorted
    .map(essay => {
      const url = `${config.siteUrl}/essays/${essay.filename}`;
      const excerpt = essay.metadata.excerpt || essay.content.trim().substring(0, 200) + '...';

      return `    <item>
      <title>${escapeXml(essay.metadata.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(excerpt)}</description>
      <pubDate>${formatRssDate(essay.metadata.date)}</pubDate>
    </item>`;
    })
    .join('\n');

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(config.siteTitle)}</title>
    <link>${escapeXml(config.siteUrl)}/</link>
    <description>${escapeXml(config.siteDescription)}</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(config.siteUrl)}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  await fs.writeFile('./rss.xml', feed);
  console.log(`✅ Generated rss.xml with ${sorted.length} ${sorted.length === 1 ? 'essay' : 'essays'}`);
}

// Function to process a single book markdown file
async function processBookFile(filePath) {
  try {
    const fileContent = await fs.readFile(filePath, 'utf8');
    const parsed = matter(fileContent);
    const { data: metadata, content: markdownContent } = parsed;
    
    const htmlContent = marked(markdownContent);
    
    console.log(`✅ Processed book: ${metadata.title} by ${metadata.author}`);
    
    return {
      metadata,
      content: markdownContent,
      htmlContent
    };
    
  } catch (error) {
    console.error(`❌ Error processing book ${filePath}:`, error.message);
    return null;
  }
}

// Function to generate books page
async function generateBooksPage(books) {
  try {
    const sortedBooks = books.sort((a, b) => new Date(b.metadata.date) - new Date(a.metadata.date));
    
    // Calculate pagination
    const totalBooks = sortedBooks.length;
    const booksPerPage = config.booksPerPage;
    const totalPages = Math.ceil(totalBooks / booksPerPage);
    
    // Generate all book pages
    for (let page = 1; page <= totalPages; page++) {
      const startIndex = (page - 1) * booksPerPage;
      const endIndex = startIndex + booksPerPage;
      const pageBooks = sortedBooks.slice(startIndex, endIndex);
      
      await generateSingleBookPage(sortedBooks, pageBooks, page, totalPages);
    }
    
    console.log(`✅ Generated ${totalPages} book pages`);
    
    return books;
    
  } catch (error) {
    console.error('❌ Error generating books pages:', error.message);
    return [];
  }
}

async function generateSingleBookPage(allBooks, pageBooks, currentPage, totalPages) {
  // Generate table of contents for all books
  const tableOfContents = allBooks
    .map((book, index) => {
      const id = book.metadata.slug || slugify(book.metadata.title);
      const bookPage = Math.ceil((index + 1) / config.booksPerPage);
      const href = currentPage === bookPage ? `#${id}` : `books-${bookPage}.html#${id}`;
      const isOnCurrentPage = currentPage === bookPage;
      
      return `<div class="nav-book-item ${isOnCurrentPage ? 'current-page' : ''}">
        <a href="${href}" onclick="toggleBookNav()">${book.metadata.title}</a>
        <span class="nav-author">by ${book.metadata.author}</span>
      </div>`;
    })
    .join('');
  
  // Generate book items for this page
  const bookItems = pageBooks
    .map(book => {
      const id = book.metadata.slug || slugify(book.metadata.title);
      return `
    <div class="book-item" id="${id}">
      <div class="book-header">
        <div>
          <h2>${book.metadata.title}</h2>
          <p class="book-meta">by ${book.metadata.author}</p>
        </div>
        <a href="#top" class="back-to-top">↑ Back to top</a>
      </div>
      <div class="book-thoughts">
        ${book.htmlContent}
      </div>
    </div>`;
    })
    .join('\n');

  // Generate pagination controls
  const paginationControls = generatePaginationControls(currentPage, totalPages);

  const booksPageHtml = booksPageTemplate
    .replace('{{tableOfContents}}', tableOfContents)
    .replace('{{books}}', bookItems)
    .replace('{{pagination}}', paginationControls)
    .replace('{{pageInfo}}', totalPages > 1 ? `<div class="page-info">Page ${currentPage} of ${totalPages}</div>` : '');
  
  // Write the appropriate file
  const filename = currentPage === 1 ? 'books.html' : `books-${currentPage}.html`;
  await fs.writeFile(filename, booksPageHtml);
}

function generatePaginationControls(currentPage, totalPages) {
  if (totalPages <= 1) return '';
  
  let controls = '<div class="pagination">';
  
  // Previous button
  if (currentPage > 1) {
    const prevFile = currentPage === 2 ? 'books.html' : `books-${currentPage - 1}.html`;
    controls += `<a href="${prevFile}" class="pagination-btn">← Previous</a>`;
  }
  
  // Page numbers
  controls += '<span class="page-numbers">';
  for (let i = 1; i <= totalPages; i++) {
    const fileName = i === 1 ? 'books.html' : `books-${i}.html`;
    const isActive = i === currentPage ? ' active' : '';
    controls += `<a href="${fileName}" class="page-number${isActive}">${i}</a>`;
  }
  controls += '</span>';
  
  // Next button
  if (currentPage < totalPages) {
    const nextFile = `books-${currentPage + 1}.html`;
    controls += `<a href="${nextFile}" class="pagination-btn">Next →</a>`;
  }
  
  controls += '</div>';
  return controls;
}

// Function to update homepage with latest books
async function updateHomepageWithBooks(books) {
  const homepagePath = './index.html';
  
  try {
    let homepageHtml = await fs.readFile(homepagePath, 'utf8');
    
    // Generate featured books HTML (top 3)
    const featuredBooks = books
      .sort((a, b) => new Date(b.metadata.date) - new Date(a.metadata.date))
      .slice(0, 3)
      .map(book => {
        const id = book.metadata.slug || slugify(book.metadata.title);
        return `    <li><a href="books.html#${id}">${book.metadata.title}</a> <span style="color: #666;">— ${book.metadata.author}</span></li>`;
      })
      .join('\n');
    
    // Replace the featured books in index.html
    const featuredBooksRegex = /(<h2>Recent Book Recommendations<\/h2>\s*<ul>)([\s\S]*?)(<\/ul>)/;
    const newFeaturedBooks = `$1\n${featuredBooks}\n  $3`;
    
    homepageHtml = homepageHtml.replace(featuredBooksRegex, newFeaturedBooks);
    
    await fs.writeFile(homepagePath, homepageHtml);
    console.log('✅ Updated homepage with featured books');
    
  } catch (error) {
    console.error('❌ Error updating homepage with books:', error.message);
  }
}

// Function to process a single markdown file
async function processMarkdownFile(filePath) {
  try {
    const fileContent = await fs.readFile(filePath, 'utf8');
    const parsed = matter(fileContent);
    const { data: metadata, content: markdownContent } = parsed;
    
    // Generate filename from title or use original filename
    const filename = metadata.slug || slugify(metadata.title) || path.basename(filePath, '.md');
    const outputPath = path.join(config.outputDir, `${filename}.html`);
    
    // Convert markdown to HTML
    const htmlContent = convertMarkdownToHtml(markdownContent, metadata);
    
    // Ensure output directory exists
    await fs.ensureDir(config.outputDir);
    
    // Write HTML file
    await fs.writeFile(outputPath, htmlContent);
    
    console.log(`✅ Converted: ${path.basename(filePath)} → ${filename}.html`);
    
    return {
      filename: `${filename}.html`,
      metadata,
      content: markdownContent
    };
    
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return null;
  }
}

// Function to update essays.html with new essay list
async function updateEssaysIndex(essays) {
  const essaysIndexPath = './essays.html';
  
  try {
    let essaysHtml = await fs.readFile(essaysIndexPath, 'utf8');
    
    // Generate essay list HTML
    const essayListItems = essays
      .sort((a, b) => new Date(b.metadata.date) - new Date(a.metadata.date))
      .map(essay => {
        const excerpt = essay.metadata.excerpt || essay.content.substring(0, 150) + '...';
        return `    <li class="essay-item">
      <div class="essay-title">
        <a href="essays/${essay.filename}">${essay.metadata.title}</a>
      </div>
      <div class="essay-date">${formatDate(essay.metadata.date)}</div>
      <div class="essay-excerpt">
        ${excerpt}
      </div>
    </li>`;
      })
      .join('\n\n');
    
    // Replace the essay list in essays.html
    const essayListRegex = /(<ul class="essay-list">)([\s\S]*?)(<\/ul>)/;
    const newEssayList = `$1\n${essayListItems}\n  $3`;
    
    essaysHtml = essaysHtml.replace(essayListRegex, newEssayList);
    
    await fs.writeFile(essaysIndexPath, essaysHtml);
    console.log('✅ Updated essays.html with new essay list');
    
  } catch (error) {
    console.error('❌ Error updating essays index:', error.message);
  }
}

// Function to update homepage with latest essays
async function updateHomepage(essays) {
  const homepagePath = './index.html';
  
  try {
    let homepageHtml = await fs.readFile(homepagePath, 'utf8');
    
    // Generate latest essays HTML (top 3)
    const latestEssays = essays
      .sort((a, b) => new Date(b.metadata.date) - new Date(a.metadata.date))
      .slice(0, 3)
      .map(essay => {
        return `    <li><a href="essays/${essay.filename}">${essay.metadata.title}</a> <span style="color: #666;">— ${formatDate(essay.metadata.date)}</span></li>`;
      })
      .join('\n');
    
    // Replace the latest essays in index.html
    const latestEssaysRegex = /(<h2>Latest Essays<\/h2>\s*<ul>)([\s\S]*?)(<\/ul>)/;
    const newLatestEssays = `$1\n${latestEssays}\n  $3`;
    
    homepageHtml = homepageHtml.replace(latestEssaysRegex, newLatestEssays);
    
    await fs.writeFile(homepagePath, homepageHtml);
    console.log('✅ Updated homepage with latest essays');
    
  } catch (error) {
    console.error('❌ Error updating homepage:', error.message);
  }
}

// Main build function
async function build() {
  console.log('🚀 Building website...\n');
  
  try {
    // Ensure source directories exist
    await fs.ensureDir(config.srcDir);
    await fs.ensureDir(config.booksDir);
    
    // Process Essays
    const markdownFiles = await fs.readdir(config.srcDir);
    const mdFiles = markdownFiles.filter(file => file.endsWith('.md') && !file.startsWith('_'));
    
    console.log('📝 Processing essays...');
    const essays = [];
    for (const file of mdFiles) {
      const filePath = path.join(config.srcDir, file);
      const result = await processMarkdownFile(filePath);
      if (result) {
        essays.push(result);
      }
    }
    
    // Process Books
    const bookFiles = await fs.readdir(config.booksDir);
    const bookMdFiles = bookFiles.filter(file => file.endsWith('.md') && !file.startsWith('_'));
    
    console.log('\n📚 Processing books...');
    const books = [];
    for (const file of bookMdFiles) {
      const filePath = path.join(config.booksDir, file);
      const result = await processBookFile(filePath);
      if (result) {
        books.push(result);
      }
    }
    
    // Generate pages
    if (essays.length > 0) {
      await updateEssaysIndex(essays);
      await updateHomepage(essays);
      await generateRssFeed(essays);
    }
    
    if (books.length > 0) {
      await generateBooksPage(books);
      await updateHomepageWithBooks(books);
    }
    
    console.log(`\n✨ Build complete! Processed ${essays.length} essays and ${books.length} books.`);
    
  } catch (error) {
    console.error('❌ Build failed:', error.message);
  }
}

// Watch mode for development
function startWatcher() {
  console.log('👀 Watching for changes in ./src and ./src/books...\n');
  
  const watcher = chokidar.watch(['./src/*.md', './src/books/*.md'], {
    persistent: true,
    ignoreInitial: false
  });
  
  watcher.on('change', () => {
    console.log('📝 Markdown file changed, rebuilding...\n');
    build();
  });
  
  watcher.on('add', () => {
    console.log('📝 New markdown file added, rebuilding...\n');
    build();
  });
}

// CLI handling
const args = process.argv.slice(2);
if (args.includes('--watch') || args.includes('-w')) {
  startWatcher();
} else {
  build();
}