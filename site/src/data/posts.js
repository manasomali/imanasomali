import { lazy } from 'react';
import postsMeta from './postsMeta';

// The entries of postsMeta.js, each with its lazy body. Every src/posts/<slug>/index.jsx
// becomes its own chunk; the feed plugin in vite.config.js fails the build when a slug
// has no body, so `bodies[...]` is never missing in a built site.
const bodies = import.meta.glob('../posts/*/index.jsx');

const posts = postsMeta.map((post) => ({
  ...post,
  Body: lazy(bodies[`../posts/${post.slug}/index.jsx`]),
}));

export default posts;
