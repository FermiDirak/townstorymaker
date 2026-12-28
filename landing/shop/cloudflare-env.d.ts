/** What wrangler.jsonc connects to the site. */
interface CloudflareEnv {
  DOWNLOADS: import('@cloudflare/workers-types').R2Bucket;
}
