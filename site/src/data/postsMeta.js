// Posts listed at /posts and served at /posts/<slug>. Title and summary live in
// public/locales/*/translation.json under pages.posts.items.<slug>, and tag names under
// pages.posts.tags.<tag>. The body is src/posts/<slug>/index.jsx, a lazy chunk that carries
// its own text in both languages, so long posts stay out of translation.json, which every
// page fetches. `date` is the publication day (YYYY-MM-DD). Add the URL to
// public/sitemap.xml too.
//
// Plain data with no imports: vite.config.js reads it at build time to write the RSS feeds
// (feed.js), and src/data/posts.js adds the lazy bodies for the app.
const postsMeta = [
  {
    slug: 'teclados',
    date: '2026-12-13',
    tags: ['diy', 'keyboards'],
  },
  {
    slug: 'playground-gatos',
    date: '2026-11-08',
    tags: ['diy', 'woodworking'],
  },
];

export default postsMeta;
