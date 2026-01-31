# markdownify

HTML to Markdown converter CLI. Convert web pages, docs, articles to clean Markdown. Batch conversion support.

## Installation

```bash
npm install -g @lxgicstudios/markdownify
```

Or use directly:

```bash
npx @lxgicstudios/markdownify page.html -o page.md
```

## Quick Start

```bash
# Convert HTML file
markdownify page.html -o page.md

# Convert from URL
markdownify https://example.com/article -o article.md

# Convert clipboard
pbpaste | markdownify
```

## What It Handles

### Preserves
- Headings (H1-H6)
- Lists (ordered, unordered, nested)
- Code blocks with language
- Tables
- Images with alt text
- Links

### Cleans
- Removes scripts/styles
- Strips empty elements
- Normalizes whitespace
- Fixes encoding

## Commands

```bash
# Basic conversion
markdownify input.html

# From URL with article extraction
markdownify https://blog.com/post --article

# Batch convert directory
markdownify ./html/*.html -o ./markdown/

# Preserve specific elements
markdownify page.html --keep-classes

# GitHub Flavored Markdown
markdownify page.html --gfm

# Include images as data URIs
markdownify page.html --inline-images

# Extract main content only
markdownify https://news.site/article --readability
```

## Piping Support

```bash
# From curl
curl https://example.com | markdownify > page.md

# Chain with other tools
markdownify page.html | grep -A5 "## Features"
```

## Programmatic Usage

```javascript
const { convert, convertUrl } = require('@lxgicstudios/markdownify');

// Convert HTML string
const markdown = convert('<h1>Hello</h1><p>World</p>');

// Convert from URL
const article = await convertUrl('https://example.com/article', {
  article: true,
  gfm: true
});
```

## Why markdownify?

- **Clean output** - Readable, well-formatted Markdown
- **URL support** - Fetch and convert in one command
- **Article mode** - Extracts main content automatically
- **Batch processing** - Convert entire directories

---

**Built by [LXGIC Studios](https://lxgicstudios.com)**

🔗 [GitHub](https://github.com/lxgicstudios/markdownify) · [Twitter](https://x.com/lxgicstudios)
