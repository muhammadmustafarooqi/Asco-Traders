import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
const outDir = path.join(rootDir, 'out');
const publicDir = path.join(rootDir, 'public');

function walkFiles(dir, extFilter = null) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extFilter));
    } else if (!extFilter || extFilter.some((e) => entry.name.endsWith(e))) {
      results.push(full);
    }
  }
  return results;
}

// Exact case-sensitive file existence check on Windows
function existsExactCase(targetPath) {
  if (!fs.existsSync(targetPath)) return false;
  const rel = path.relative(rootDir, targetPath);
  const parts = rel.split(path.sep);
  let current = rootDir;
  for (const part of parts) {
    if (!part || part === '.') continue;
    const entries = fs.readdirSync(current);
    if (!entries.includes(part)) return false;
    current = path.join(current, part);
  }
  return true;
}

// 1. Crawl HTML files in out/
const htmlFiles = walkFiles(outDir, ['.html']);
const brokenRefs = [];
const caseMismatches = [];
const seoPages = [];

for (const htmlFile of htmlFiles) {
  const relHtml = path.relative(outDir, htmlFile).replace(/\\/g, '/');
  const html = fs.readFileSync(htmlFile, 'utf8');

  // Check href, src, srcset, og:image
  const attrRegex = /(?:href|src)=["']([^"'#]+)["']/g;
  let m;
  while ((m = attrRegex.exec(html)) !== null) {
    const val = m[1].trim();
    if (!val || val.startsWith('http') || val.startsWith('mailto:') || val.startsWith('tel:') || val.startsWith('data:') || val.startsWith('javascript:')) {
      // Check og:image if it's ascotraders.com
      if (val.startsWith('https://ascotraders.com/')) {
        const sub = val.replace('https://ascotraders.com', '');
        const resolved = path.join(outDir, sub.split('?')[0]);
        if (!fs.existsSync(resolved)) {
          brokenRefs.push({ page: relHtml, url: val });
        } else if (!existsExactCase(resolved)) {
          caseMismatches.push({ page: relHtml, url: val });
        }
      }
      continue;
    }
    if (val.startsWith('/')) {
      const clean = val.split('?')[0];
      let resolved = path.join(outDir, clean);
      if (clean === '/') {
        resolved = path.join(outDir, 'index.html');
      } else if (!path.extname(clean)) {
        // Next.js static export: /about -> out/about.html or out/about/index.html
        if (fs.existsSync(resolved + '.html')) resolved = resolved + '.html';
        else if (fs.existsSync(path.join(resolved, 'index.html'))) resolved = path.join(resolved, 'index.html');
      }
      if (!fs.existsSync(resolved)) {
        brokenRefs.push({ page: relHtml, url: val });
      } else if (!existsExactCase(resolved)) {
        caseMismatches.push({ page: relHtml, url: val });
      }
    }
  }

  // Extract SEO tags
  const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) || html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const canonMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i);
  const ogTitleMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)["']/i);
  const ogDescMatch = html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i);
  const ogImgMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']*)["']/i);
  const twCardMatch = html.match(/<meta[^>]+name=["']twitter:card["'][^>]+content=["']([^"']*)["']/i);
  const robotsMeta = html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i);
  const h1Matches = html.match(/<h1[\s>]/gi) || [];

  seoPages.push({
    page: relHtml,
    title: titleMatch ? titleMatch[1] : null,
    description: descMatch ? descMatch[1] : null,
    canonical: canonMatch ? canonMatch[1] : null,
    ogTitle: ogTitleMatch ? ogTitleMatch[1] : null,
    ogDesc: ogDescMatch ? ogDescMatch[1] : null,
    ogImage: ogImgMatch ? ogImgMatch[1] : null,
    twitterCard: twCardMatch ? twCardMatch[1] : null,
    robots: robotsMeta ? robotsMeta[1] : null,
    h1Count: h1Matches.length,
  });
}

// 2. Unused files in public/
const publicFiles = walkFiles(publicDir);
const codeFiles = [
  ...walkFiles(path.join(rootDir, 'app'), ['.ts', '.tsx']),
  ...walkFiles(path.join(rootDir, 'components'), ['.ts', '.tsx']),
  ...walkFiles(path.join(rootDir, 'lib'), ['.ts', '.tsx']),
  ...walkFiles(path.join(rootDir, 'styles'), ['.css']),
];
const allCode = codeFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

const unusedPublic = [];
const over300KB = [];
for (const pf of publicFiles) {
  const rel = '/' + path.relative(publicDir, pf).replace(/\\/g, '/');
  const st = fs.statSync(pf);
  if (st.size > 300 * 1024) {
    over300KB.push({ file: 'public' + rel, sizeKB: (st.size / 1024).toFixed(1) });
  }
  // Ignore og/ since they are referenced dynamically via template literal `/og/${category.slug}-${item.id}.jpg`
  if (rel.startsWith('/og/')) continue;
  if (!allCode.includes(rel)) {
    unusedPublic.push({ file: 'public' + rel, sizeKB: (st.size / 1024).toFixed(1) });
  }
}

// 3. Unused components
const compFiles = walkFiles(path.join(rootDir, 'components'), ['.tsx', '.ts']);
const unusedComponents = [];
for (const cf of compFiles) {
  const base = path.basename(cf, path.extname(cf));
  const otherCode = codeFiles.filter((f) => f !== cf).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  if (!otherCode.includes(base)) {
    unusedComponents.push(path.relative(rootDir, cf).replace(/\\/g, '/'));
  }
}

// 4. Duplicate titles/descriptions across item pages
const itemSeo = seoPages.filter((p) => p.page.startsWith('products/') && p.page.split('/').length === 3);
const titleCounts = {};
const descCounts = {};
for (const p of itemSeo) {
  if (p.title) titleCounts[p.title] = (titleCounts[p.title] || 0) + 1;
  if (p.description) descCounts[p.description] = (descCounts[p.description] || 0) + 1;
}
const dupTitles = Object.entries(titleCounts).filter(([, c]) => c > 1);
const dupDescs = Object.entries(descCounts).filter(([, c]) => c > 1);

console.log(JSON.stringify({
  htmlCount: htmlFiles.length,
  brokenRefsCount: brokenRefs.length,
  brokenRefs: brokenRefs.slice(0, 20),
  caseMismatchesCount: caseMismatches.length,
  caseMismatches: caseMismatches.slice(0, 20),
  unusedPublicCount: unusedPublic.length,
  unusedPublic,
  over300KB,
  unusedComponents,
  dupTitles,
  dupDescs,
  h1Issues: seoPages.filter((p) => p.h1Count !== 1 && p.page !== '_not-found.html' && p.page !== '404.html').map((p) => ({ page: p.page, h1Count: p.h1Count })),
  sampleSeo: seoPages.filter((p) => ['index.html', 'products.html', 'about.html', 'gallery.html', 'contact.html', 'products/profile-lights.html', 'products/profile-lights/prof-01.html'].includes(p.page)),
}, null, 2));
