#!/usr/bin/env node

const { convert, convertUrl, convertFile } = require('../src/index');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);

function getArg(name) {
  const idx = args.indexOf(`--${name}`);
  if (idx >= 0) return args[idx + 1];
  const shortIdx = args.indexOf(`-${name[0]}`);
  if (shortIdx >= 0) return args[shortIdx + 1];
  return null;
}

function hasFlag(name) {
  return args.includes(`--${name}`);
}

async function main() {
  const input = args[0];
  
  if (!input || input === '--help' || input === '-h') {
    console.log(`
markdownify - HTML to Markdown Converter

Usage:
  markdownify <file.html> [options]
  markdownify <url> [options]
  cat file.html | markdownify

Options:
  -o, --output <file>   Output file path
  --article             Extract article/main content only
  --gfm                 GitHub Flavored Markdown
  --keep-classes        Preserve class attributes

Examples:
  markdownify page.html -o page.md
  markdownify https://example.com/article --article
  markdownify *.html -o ./markdown/
  curl https://example.com | markdownify
`);
    process.exit(0);
  }
  
  try {
    const output = getArg('output') || getArg('o');
    const options = {
      article: hasFlag('article'),
      gfm: hasFlag('gfm'),
      keepClasses: hasFlag('keep-classes')
    };
    
    let markdown;
    
    // Check if input is URL
    if (input.startsWith('http://') || input.startsWith('https://')) {
      console.error(`Fetching ${input}...`);
      markdown = await convertUrl(input, options);
    }
    // Check if input is a glob pattern or file
    else if (input.includes('*')) {
      const glob = require('path');
      const dir = path.dirname(input);
      const pattern = path.basename(input).replace('*', '');
      
      const files = fs.readdirSync(dir)
        .filter(f => f.endsWith(pattern.replace('*', '')));
      
      const outDir = output || './';
      fs.mkdirSync(outDir, { recursive: true });
      
      for (const file of files) {
        const inputPath = path.join(dir, file);
        const outputPath = path.join(outDir, file.replace('.html', '.md'));
        convertFile(inputPath, outputPath, options);
        console.log(`✓ ${file} → ${path.basename(outputPath)}`);
      }
      return;
    }
    // Regular file
    else if (fs.existsSync(input)) {
      markdown = convertFile(input, null, options);
    }
    // Stdin
    else {
      let data = '';
      process.stdin.setEncoding('utf8');
      for await (const chunk of process.stdin) {
        data += chunk;
      }
      markdown = convert(data, options);
    }
    
    if (output) {
      fs.writeFileSync(output, markdown);
      console.error(`✓ Wrote ${output}`);
    } else {
      console.log(markdown);
    }
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

main();
