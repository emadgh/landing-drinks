import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const destination = resolve(root, 'dist-standalone/index.html');

// Keep the standard Vite build/config unchanged. Bundle every imported asset
// (including the eager product/splash globs and Sass font/background URLs).
const result = await build({
  root,
  base: './',
  build: {
    write: false,
    assetsInlineLimit: () => true,
    cssCodeSplit: false,
    modulePreload: false,
    sourcemap: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});

const files = (Array.isArray(result) ? result : [result]).flatMap(item => item.output);
const outputs = new Map(files.map(file => [file.fileName, file]));
const consumed = new Set(['index.html']);
const index = outputs.get('index.html');
if (index?.type !== 'asset') throw new Error('Vite did not generate index.html');

function outputName(url) {
  return decodeURIComponent(url.split(/[?#]/, 1)[0]).replace(/^\.?\//, '');
}

function attr(tag, name) {
  return tag.match(new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27)', 'i'))?.slice(1).find(value => value !== undefined);
}

const mime = {
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.gif': 'image/gif',
  '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff': 'font/woff',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf',
};

async function dataUrl(url) {
  if (/^(data:|#)/i.test(url)) return url;
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(url)) {
    throw new Error('External HTML resource: ' + url);
  }
  const name = outputName(url);
  const type = mime[name.slice(name.lastIndexOf('.')).toLowerCase()];
  if (!type) throw new Error('Unsupported HTML asset: ' + url);
  const emitted = outputs.get(name);
  let bytes;
  if (emitted?.type === 'asset') {
    consumed.add(name);
    bytes = emitted.source;
  } else {
    // Some HTML preload/icon attributes can remain source-relative in Vite.
    const path = resolve(root, name);
    const rel = relative(resolve(root, 'assets'), path);
    if (!rel || rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) {
      throw new Error('Unresolved HTML asset: ' + url);
    }
    bytes = await readFile(path);
  }
  return 'data:' + type + ';base64,' + Buffer.from(bytes).toString('base64');
}

function replaceAttr(tag, name, value) {
  return tag.replace(new RegExp('(\\s' + name + '\\s*=\\s*)(?:"[^"]*"|\\x27[^\\x27]*\\x27)', 'i'), (_, prefix) => prefix + '"' + value.replaceAll('&', '&amp;').replaceAll('"', '&quot;') + '"');
}

let scripts = 0;
let styles = 0;
async function inlineTag(tag) {
  if (/^<script\b/i.test(tag)) {
    const src = attr(tag, 'src');
    if (!src) return tag;
    const name = outputName(src);
    const chunk = outputs.get(name);
    if (chunk?.type !== 'chunk' || chunk.imports.length || chunk.dynamicImports.length || chunk.referencedFiles.length) {
      throw new Error('JavaScript is not fully bundled: ' + src);
    }
    consumed.add(name);
    scripts++;
    return '<script type="module">' + chunk.code.replace(/<\/script/gi, match => '<\\/' + match.slice(2)) + '</script>';
  }

  if (/^<link\b/i.test(tag)) {
    const rel = attr(tag, 'rel')?.toLowerCase();
    const href = attr(tag, 'href');
    if (!href) return tag;
    if (rel === 'stylesheet') {
      const name = outputName(href);
      const css = outputs.get(name);
      if (css?.type !== 'asset') throw new Error('Missing stylesheet: ' + href);
      consumed.add(name);
      const source = Buffer.from(css.source).toString('utf8');
      // Fail rather than silently ship a stylesheet that needs a network/file request.
      for (const match of source.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))/gi)) {
        const url = (match[1] ?? match[2] ?? match[3]).trim();
        if (!/^(data:|#)/i.test(url)) throw new Error('Non-inline CSS URL: ' + url);
      }
      if (/@import\s/i.test(source) || /<\/style/i.test(source)) throw new Error('Unsupported inline CSS content');
      styles++;
      return '<style>' + source + '</style>';
    }
    if (rel === 'preload' || rel === 'modulepreload') {
      // The assets are already in the document; preloads are redundant.
      const name = outputName(href);
      if (outputs.get(name)?.type === 'asset') consumed.add(name);
      return '';
    }
    if (rel === 'icon') return /^data:/i.test(href) ? tag : replaceAttr(tag, 'href', await dataUrl(href));
    throw new Error('Unexpected HTML link resource: ' + href);
  }

  const src = attr(tag, 'src');
  if (/\ssrcset\s*=/i.test(tag)) throw new Error('Standalone srcset needs explicit handling');
  return src && !/^data:/i.test(src) ? replaceAttr(tag, 'src', await dataUrl(src)) : tag;
}

// Rewrite only original HTML tags, never markup-looking strings inside bundled JS.
const original = Buffer.from(index.source).toString('utf8');
const tags = /<script\b[^>]*>[\s\S]*?<\/script\s*>|<(?:link|img)\b[^>]*>/gi;
let html = '';
let end = 0;
for (const match of original.matchAll(tags)) {
  html += original.slice(end, match.index) + await inlineTag(match[0]);
  end = match.index + match[0].length;
}
html += original.slice(end);
if (scripts !== 1 || styles !== 1) throw new Error('Expected one inline script and stylesheet');
const leftovers = files.filter(file => !consumed.has(file.fileName));
if (leftovers.length) throw new Error('Unembedded build outputs: ' + leftovers.map(file => file.fileName).join(', '));

await mkdir(resolve(root, 'dist-standalone'), { recursive: true });
await writeFile(destination, html, 'utf8');
console.log('Standalone: dist-standalone/index.html (' + (Buffer.byteLength(html) / 1024 / 1024).toFixed(2) + ' MiB)');
