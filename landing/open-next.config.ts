import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

export default {
  // Ready-made pages come from the files that were uploaded with the site, which is free. They only change when it's deployed.
  ...defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache, enableCacheInterception: true }),
  // Because the site uses code from ../client, Next.js puts its output in a folder named landing. OpenNext looks one level up.
  buildCommand: 'next build && cp -R .next/standalone/landing/. .next/standalone/',
};
