// RSS feed of the posts in a language: feed.js writes one per language at build time
export function feedUrl(lng) {
  return lng === 'pt' ? '/feed.pt.xml' : '/feed.xml';
}
