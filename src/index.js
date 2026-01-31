/**
 * markdownify - HTML to Markdown Converter
 * Convert web pages, docs, articles to clean Markdown
 */

const fs = require('fs');

// Basic HTML to Markdown converter (simple implementation)
function convert(html, options = {}) {
  let md = html;
  
  // Remove scripts and styles
  md = md.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  md = md.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  md = md.replace(/<link[^>]*>/gi, '');
  md = md.replace(/<meta[^>]*>/gi, '');
  
  // Headers
  md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n');
  md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n');
  md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n');
  md = md.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '\n#### $1\n');
  md = md.replace(/<h5[^>]*>([\s\S]*?)<\/h5>/gi, '\n##### $1\n');
  md = md.replace(/<h6[^>]*>([\s\S]*?)<\/h6>/gi, '\n###### $1\n');
  
  // Bold and italic
  md = md.replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**');
  md = md.replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*');
  
  // Links
  md = md.replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)');
  
  // Images
  md = md.replace(/<img[^>]*src="([^"]*)"[^>]*alt="([^"]*)"[^>]*>/gi, '![$2]($1)');
  md = md.replace(/<img[^>]*alt="([^"]*)"[^>]*src="([^"]*)"[^>]*>/gi, '![$1]($2)');
  md = md.replace(/<img[^>]*src="([^"]*)"[^>]*>/gi, '![]($1)');
  
  // Code blocks
  md = md.replace(/<pre[^>]*><code[^>]*class="[^"]*language-(\w+)[^"]*"[^>]*>([\s\S]*?)<\/code><\/pre>/gi, '\n```$1\n$2\n```\n');
  md = md.replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, '\n```\n$1\n```\n');
  md = md.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, '\n```\n$1\n```\n');
  md = md.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
  
  // Lists
  md = md.replace(/<ul[^>]*>/gi, '\n');
  md = md.replace(/<\/ul>/gi, '\n');
  md = md.replace(/<ol[^>]*>/gi, '\n');
  md = md.replace(/<\/ol>/gi, '\n');
  md = md.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n');
  
  // Paragraphs and breaks
  md = md.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '\n$1\n');
  md = md.replace(/<br[^>]*>/gi, '\n');
  md = md.replace(/<hr[^>]*>/gi, '\n---\n');
  
  // Blockquotes
  md = md.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, content) => {
    return '\n' + content.split('\n').map(l => `> ${l.trim()}`).join('\n') + '\n';
  });
  
  // Tables (simplified)
  md = md.replace(/<table[^>]*>([\s\S]*?)<\/table>/gi, (_, content) => {
    const rows = [];
    const rowMatches = content.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) || [];
    
    rowMatches.forEach((row, i) => {
      const cells = [];
      const cellMatches = row.match(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi) || [];
      cellMatches.forEach(cell => {
        const text = cell.replace(/<[^>]+>/g, '').trim();
        cells.push(text);
      });
      
      if (cells.length) {
        rows.push('| ' + cells.join(' | ') + ' |');
        if (i === 0) {
          rows.push('| ' + cells.map(() => '---').join(' | ') + ' |');
        }
      }
    });
    
    return '\n' + rows.join('\n') + '\n';
  });
  
  // Remove remaining HTML tags
  md = md.replace(/<[^>]+>/g, '');
  
  // Decode HTML entities
  md = md.replace(/&nbsp;/g, ' ');
  md = md.replace(/&amp;/g, '&');
  md = md.replace(/&lt;/g, '<');
  md = md.replace(/&gt;/g, '>');
  md = md.replace(/&quot;/g, '"');
  md = md.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code));
  
  // Clean up whitespace
  md = md.replace(/\n{3,}/g, '\n\n');
  md = md.trim();
  
  return md;
}

async function convertUrl(url, options = {}) {
  const https = require('https');
  const http = require('http');
  const protocol = url.startsWith('https') ? https : http;
  
  return new Promise((resolve, reject) => {
    protocol.get(url, { headers: { 'User-Agent': 'markdownify/1.0' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (options.article) {
          // Extract article content (simplified)
          const articleMatch = data.match(/<article[^>]*>([\s\S]*?)<\/article>/i) ||
                              data.match(/<main[^>]*>([\s\S]*?)<\/main>/i) ||
                              data.match(/<div[^>]*class="[^"]*content[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
          if (articleMatch) data = articleMatch[1];
        }
        resolve(convert(data, options));
      });
      res.on('error', reject);
    }).on('error', reject);
  });
}

function convertFile(inputPath, outputPath, options = {}) {
  const html = fs.readFileSync(inputPath, 'utf-8');
  const md = convert(html, options);
  if (outputPath) {
    fs.writeFileSync(outputPath, md);
  }
  return md;
}

module.exports = {
  convert,
  convertUrl,
  convertFile
};
