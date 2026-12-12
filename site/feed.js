import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import postsMeta from './src/data/postsMeta.js';

// RSS 2.0 feeds of the posts, one per language. They are built from src/data/postsMeta.js
// and the title, summary and tag names in public/locales/<lang>/translation.json, emitted
// into dist/ by `npm run build` and served by `npm run dev`. Items carry the summary, not
// the body: bodies are React chunks. Keep the files at the root: a dist/posts/ folder
// would make nginx's `try_files $uri/` take /posts as a directory instead of the app route.
// src/data/feeds.js maps a language to its file for the app's links: keep the two in step.
export const SITE_URL = 'https://manasomali.com';
export const FEEDS = [
  { lang: 'en', locale: 'en', file: 'feed.xml' },
  { lang: 'pt', locale: 'pt-BR', file: 'feed.pt.xml' },
];

const siteRoot = fileURLToPath(new URL('.', import.meta.url));
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const XML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, (char) => XML_ESCAPES[char]);
}

// YYYY-MM-DD → RFC 822 date at 00:00 UTC; rejects days that do not exist (2026-02-30)
function rfc822(date) {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (!DATE.test(date) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error(`feed: invalid post date "${date}" (expected an existing YYYY-MM-DD day)`);
  }
  return parsed.toUTCString();
}

function readTranslation(lang) {
  const path = `${siteRoot}public/locales/${lang}/translation.json`;
  return JSON.parse(readFileSync(path, 'utf8'));
}

// a missing or empty text fails the build instead of publishing the key as the title
function text(translation, lang, key) {
  const value = key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), translation);
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`feed: missing text "${key}" in public/locales/${lang}/translation.json`);
  }
  return value;
}

// checks what the app takes for granted, so a bad entry fails `npm run build` and `npm run dev`
export function validatePosts(posts = postsMeta) {
  const seen = new Set();
  for (const post of posts) {
    if (typeof post.slug !== 'string' || !SLUG.test(post.slug)) {
      throw new Error(`feed: invalid post slug ${JSON.stringify(post.slug)}`);
    }
    if (seen.has(post.slug)) throw new Error(`feed: duplicate post slug "${post.slug}"`);
    seen.add(post.slug);
    rfc822(post.date);
    if (!Array.isArray(post.tags) || post.tags.some((tag) => typeof tag !== 'string')) {
      throw new Error(`feed: tags of "${post.slug}" must be an array of strings`);
    }
    if (!existsSync(`${siteRoot}src/posts/${post.slug}/index.jsx`)) {
      throw new Error(`feed: post "${post.slug}" has no src/posts/${post.slug}/index.jsx`);
    }
  }
}

export function buildFeed({ lang, locale, file }, posts = postsMeta) {
  const translation = readTranslation(lang);
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  const title = `${text(translation, lang, 'pages.posts.title')} | Matheus Nascimento`;

  const items = sorted.map((post) => {
    const url = `${SITE_URL}/posts/${post.slug}`;
    const categories = post.tags.map(
      (tag) => `      <category>${escapeXml(text(translation, lang, `pages.posts.tags.${tag}`))}</category>`,
    );
    return [
      '    <item>',
      `      <title>${escapeXml(text(translation, lang, `pages.posts.items.${post.slug}.title`))}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${rfc822(post.date)}</pubDate>`,
      `      <description>${escapeXml(text(translation, lang, `pages.posts.items.${post.slug}.summary`))}</description>`,
      ...categories,
      '    </item>',
    ].join('\n');
  });

  // the newest post's date instead of the build time, so the same posts give the same file
  const lastBuild = sorted.length > 0 ? [`    <lastBuildDate>${rfc822(sorted[0].date)}</lastBuildDate>`] : [];

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(title)}</title>`,
    `    <link>${SITE_URL}/posts</link>`,
    `    <description>${escapeXml(text(translation, lang, 'pages.posts.intro'))}</description>`,
    `    <language>${locale}</language>`,
    `    <atom:link href="${SITE_URL}/${file}" rel="self" type="application/rss+xml"/>`,
    ...lastBuild,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

// Vite plugin: writes every feed into the build and serves it, rebuilt per request, in dev
export function rssFeeds() {
  return {
    name: 'rss-feeds',
    buildStart() {
      validatePosts();
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split('?')[0];
        const feed = FEEDS.find(({ file }) => path === `/${file}`);
        if (!feed) return next();
        try {
          const body = buildFeed(feed);
          res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
          res.end(body);
        } catch (error) {
          next(error);
        }
      });
    },
    generateBundle() {
      for (const feed of FEEDS) {
        this.emitFile({ type: 'asset', fileName: feed.file, source: buildFeed(feed) });
      }
    },
  };
}
