import type { MetadataRoute } from 'next';
import { articles } from './guides/articles';
import { allGuides } from './guides/guides';
import { link } from './markdown';

export default function sitemap(): MetadataRoute.Sitemap {
  const guides = allGuides.filter(({ slug }) => articles[slug]).map(({ slug }) => `/guides/${slug}`);
  return ['/', '/guides', ...guides, '/terms', '/refunds', '/privacy'].map((path) => ({ url: link(path) }));
}
