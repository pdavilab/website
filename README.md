# Personal Website

A minimalist, text-first personal website inspired by Paul Graham's design philosophy, with modern blue-toned aesthetics and **Markdown-powered content management**.

## Features

- ✅ **Markdown-first workflow** - Write articles in `.md`, automatically converted to HTML
- ✅ Clean, readable typography (Georgia serif for body, Arial sans-serif for headers)
- ✅ Blue color scheme (#1e3a8a, #3b82f6) with subtle hover effects
- ✅ Responsive design optimized for mobile and desktop
- ✅ Simple navigation between Home, Essays, About, and Contact
- ✅ **Automated build system** with watch mode for development
- ✅ **Frontmatter support** for metadata (title, date, excerpt, etc.)
- ✅ Contact form ready for backend integration
- ✅ RSS feed template
- ✅ No frameworks - pure HTML/CSS for fast loading
- ✅ Print-friendly styles

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Write Your First Article
Create a new `.md` file in the `src/` directory:

```markdown
---
title: "My First Article"
date: "2025-09-24"
excerpt: "A brief description that appears in the essays list."
slug: "my-first-article"
---

# Your Article Content

Write your article content here using Markdown syntax.
```

### 3. Write Your First Book Review
Create a new `.md` file in the `src/books/` directory:

```markdown
---
title: "Book Title"
author: "Author Name"
date: "2025-09-24"
excerpt: "Why this book is worth reading."
slug: "book-title"
---

Your thoughts on the book go here...
```

### 3. Build the Website
```bash
npm run build
```

This will:
- Convert all `.md` files in `src/` to essay HTML pages
- Convert all `.md` files in `src/books/` to generate the books page
- Update homepage with latest essays and book recommendations
- Update essays listing page

### 4. Development Mode (Auto-rebuild on changes)
```bash
npm run dev
```

### 5. Serve Locally
```bash
npm run serve
```

## File Structure

```
├── src/                    # 📝 Write your articles here (Markdown)
│   ├── _template.md       # Template for new articles
│   ├── why-simplicity-wins.md
│   ├── notes-on-building.md
│   └── books/             # 📚 Write your book reviews here
│       ├── _book-template.md
│       ├── the-design-of-everyday-things.md
│       ├── thinking-fast-and-slow.md
│       └── [more books...]
├── essays/                 # 🚀 Generated HTML files (auto-generated)
├── books.html             # 📚 Generated books page (auto-generated)
├── index.html             # Homepage (auto-updated with latest content)
├── essays.html            # Essays listing (auto-updated)
├── about.html             # About page
├── contact.html           # Contact page
├── styles.css             # Shared styles
├── build.js               # Build system
├── package.json           # Dependencies
└── README.md              # This file
```

## Writing Workflow

### Creating New Articles

1. **Create a new `.md` file** in the `src/` directory
2. **Add frontmatter** with metadata:
   ```yaml
   ---
   title: "Your Article Title"
   date: "2025-09-24"
   excerpt: "Brief description for the essays list"
   slug: "url-friendly-filename" # Optional, auto-generated from title
   ---
   ```
3. **Write your content** using Markdown syntax
4. **Run the build** command to generate HTML
5. **Articles automatically appear** on homepage and essays page

### Creating New Book Reviews

1. **Create a new `.md` file** in the `src/books/` directory
2. **Add book frontmatter** with metadata:
   ```yaml
   ---
   title: "Book Title"
   author: "Author Name" 
   date: "2025-09-24"
   excerpt: "Why this book is worth reading"
   slug: "book-title" # Optional, auto-generated from title
   ---
   ```
3. **Write your review** using the book template as a guide
4. **Run the build** command to regenerate the books page
5. **Books automatically appear** on homepage and books page

### Supported Markdown Features

- **Headers** (`# ## ###`)
- **Emphasis** (`*italic*`, `**bold**`)
- **Lists** (bulleted and numbered)
- **Links** (`[text](url)`)
- **Code blocks** and `inline code`
- **Blockquotes** (`> quote`)
- **Line breaks** and paragraphs

### Build Commands

```bash
# Build once
npm run build

# Watch mode (rebuilds on file changes)
npm run dev

# Serve locally for testing
npm run serve

# Then visit http://localhost:3000
```

### Frontmatter Fields

- `title` (required) - Article title
- `date` (required) - Publication date (YYYY-MM-DD)
- `excerpt` (optional) - Description for essays list
- `slug` (optional) - Custom URL filename

## Customization

### Personal Information
Replace the following placeholders throughout the site:
- `Your Name` - Replace with your actual name
- `you@email.com` - Replace with your email address
- `yourname.com` - Replace with your domain
- `@yourusername` - Replace with your social media handles

### Content
1. **Write articles in Markdown**: Create `.md` files in the `src/` directory
2. **Use the template**: Copy `src/_template.md` as a starting point
3. **Update About page**: Edit `about.html` with your background and interests
4. **Update Contact**: Modify contact information in `contact.html`

## Adding New Essays

**The Easy Way (Recommended):**
1. Create a new `.md` file in `src/` directory
2. Add frontmatter with title, date, and excerpt
3. Write your content in Markdown
4. Run `npm run build`
5. Your essay automatically appears on the website!

**Manual Way (Not recommended):**
1. Create HTML file manually in `essays/` directory
2. Update essays list in `index.html` and `essays.html`
3. Add to `rss.xml`

## Development Workflow

### Day-to-day Writing
```bash
# Start development mode (auto-rebuilds on changes)
npm run dev

# In another terminal, serve the site locally
npm run serve

# Write your articles in src/*.md files
# Changes automatically rebuild and update the site
```

### Publishing
```bash
# Build the final site
npm run build

# Deploy the entire directory to your hosting provider
# All HTML files are generated and ready to serve
```

### Styling
- All styles are in `styles.css` for easy maintenance
- Color scheme uses CSS variables for the blue tones
- Mobile-first responsive design with breakpoints at 768px and 480px

## Adding New Essays

1. Create a new HTML file in the `essays/` directory
2. Use the existing essay templates as a starting point
3. Update the essays list in both `index.html` and `essays.html`
4. Add the new essay to `rss.xml`

## Deployment Options

### GitHub Pages
1. Push to a GitHub repository
2. Enable GitHub Pages in repository settings
3. Point to the main branch

### Netlify
1. Connect your GitHub repository to Netlify
2. Set build command to none (static site)
3. Set publish directory to root

### Static Hosting
Upload all files to any static web hosting service (AWS S3, Vercel, etc.)

## Contact Form Integration

The contact form is currently a static HTML form. To make it functional, you'll need to:

1. **Netlify Forms**: Add `netlify` attribute to the form tag
2. **Formspree**: Update the form action to your Formspree endpoint
3. **Custom Backend**: Point the form action to your own server endpoint

## Performance

- No external dependencies or frameworks
- Optimized for fast loading
- Clean semantic HTML structure
- Minimal CSS with efficient selectors
- Print styles included for offline reading

## Browser Support

Supports all modern browsers. Uses standard CSS features with graceful degradation for older browsers.

## License

This template is open source. Feel free to use and modify for your own personal website.