import { join } from 'node:path';
import type { NextConfig } from 'next';
import type { RouteHas } from 'next/dist/lib/load-custom-routes';

const asksForMarkdown: RouteHas[] = [{ type: 'header', key: 'accept', value: '(.*)text/markdown(.*)' }];

const config: NextConfig = {
  // The pictures are already small, and resizing them on the server costs money.
  images: { unoptimized: true },
  // The live town uses the app's own engine from ../client, with this folder's copy of three.
  turbopack: {
    root: join(import.meta.dirname, '..'),
    resolveAlias: { three: './node_modules/three', 'three/addons/*': './node_modules/three/examples/jsm/*' },
  },
  // This guide's old address.
  redirects: async () => [
    { source: '/guides/first-coding-agent', destination: '/guides/first-ai-agent', permanent: true },
    { source: '/guides/first-coding-agent.md', destination: '/guides/first-ai-agent.md', permanent: true },
  ],
  // AI agents that ask for Markdown get it at each page's own address.
  rewrites: async () => ({
    beforeFiles: [
      { source: '/', has: asksForMarkdown, destination: '/index.md' },
      { source: '/guides', has: asksForMarkdown, destination: '/guides.md' },
      { source: '/guides/:slug([a-z0-9-]+)', has: asksForMarkdown, destination: '/guides/md/:slug' },
      { source: '/guides/:slug([a-z0-9-]+)\\.md', destination: '/guides/md/:slug' },
    ],
    afterFiles: [],
    fallback: [],
  }),
};

export default config;
