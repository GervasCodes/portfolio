#!/usr/bin/env node
/**
 * Runs after `vite build`. Writes one HTML file per public page into dist/ with
 * its own title, description, canonical address, share tags and a plain-text
 * copy of the content, so crawlers that do not run JavaScript can read it.
 * React still renders the real page. The content is a snapshot taken at build
 * time: redeploy after publishing. If the API is unreachable the build goes on.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(root, 'dist');

// Same .env handling as generate-seo.js, for local builds.
for (const file of ['.env.local', '.env']) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) continue;
  for (const line of fs.readFileSync(full, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const API = (process.env.VITE_API_URL || 'https://portfolio-backend-h4y3.onrender.com').replace(/\/+$/, '');
const SITE = (process.env.VITE_SITE_URL || 'https://gervas.online').replace(/\/+$/, '');

async function get(url) {
  try {
    const res = await fetch(`${API}${url}`, { signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()).data;
  } catch (err) {
    console.warn(`[prerender] ${url} skipped: ${err.message}`);
    return null;
  }
}

// Everything from the CMS is escaped before it goes into HTML.
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (v, max = 160) => {
  const t = String(v ?? '').replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
};

const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function render({ route, title, description, body }) {
  let html = template;
  const set = (attr, value) => {
    html = html.replace(new RegExp(`(<meta data-rh="true" ${attr} content=")[^"]*(")`), (_, a, b) => a + esc(value) + b);
  };
  if (title) {
    html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`);
    set('property="og:title"', title);
  }
  if (description) {
    set('name="description"', clip(description));
    set('property="og:description"', clip(description));
  }
  // The root file is also the fallback for unknown addresses, so it gets no canonical.
  if (route !== '/') {
    const url = esc(SITE + route);
    html = html.replace('</head>', () => `  <link data-rh="true" rel="canonical" href="${url}" />\n    <meta data-rh="true" property="og:url" content="${url}" />\n  </head>`);
  }
  const links = [['/', 'Home'], ['/about', 'About'], ['/projects', 'Projects'], ['/blog', 'Blog'], ['/resume', 'Resume'], ['/contact', 'Contact']]
    .map(([href, label]) => `<a href="${href}">${label}</a>`).join(' | ');
  html = html.replace('<div id="root"></div>', () => `<div id="root"></div>\n    <noscript><nav>${links}</nav>${body}</noscript>`);

  const dir = path.join(DIST, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

const [profile, projects, posts] = await Promise.all([
  get('/api/profile'), get('/api/projects?limit=1000&page=1'), get('/api/blog?limit=1000&page=1'),
]);
const name = profile?.full_name || 'Gervas Gervas';
const role = profile?.title || 'Full-stack developer';
const safeSlug = (s) => typeof s === 'string' && /^[\w-]+$/.test(s);
const work = (projects || []).filter((p) => safeSlug(p.slug));
const writing = (posts || []).filter((p) => safeSlug(p.slug));
const workList = list(work.map((p) => `<a href="/projects/${p.slug}">${esc(p.title)}</a> ${esc(p.summary)}`));
const postList = list(writing.map((p) => `<a href="/blog/${p.slug}">${esc(p.title)}</a> ${esc(p.excerpt)}`));
const intro = `<h1>${esc(name)}</h1><p>${esc(role)}</p><p>${esc(profile?.tagline)}</p><p>${esc(profile?.location)}</p>`;

const pages = [
  { route: '/about', title: `About | ${name}`, description: profile?.bio || `About ${name}, ${role}.`, body: `${intro}<p>${esc(profile?.bio)}</p>` },
  { route: '/projects', title: `Projects | ${name}`, description: `Projects by ${name}, ${role}.`, body: `<h1>Projects</h1>${workList}` },
  { route: '/blog', title: `Blog | ${name}`, description: `Articles by ${name}.`, body: `<h1>Blog</h1>${postList}` },
  { route: '/resume', title: `Resume | ${name}`, description: `Resume of ${name}, ${role}.`, body: intro },
  { route: '/contact', title: `Contact | ${name}`, description: `Contact ${name}, ${role}.`, body: `<h1>Contact</h1>${profile?.email ? `<p>${esc(profile.email)}</p>` : ''}` },
  ...work.map((p) => ({ route: `/projects/${p.slug}`, title: `${p.title} | ${name}`, description: p.summary, body: `<h1>${esc(p.title)}</h1><p>${esc(p.summary)}</p>` })),
  ...writing.map((p) => ({ route: `/blog/${p.slug}`, title: `${p.title} | ${name}`, description: p.excerpt, body: `<h1>${esc(p.title)}</h1><p>${esc(p.excerpt)}</p>` })),
  // Last, so the template the other pages are built from stays clean.
  { route: '/', body: `${intro}<h2>Projects</h2>${workList}` },
];
pages.forEach(render);
console.log(`[prerender] wrote ${pages.length} pages for ${SITE}`);
