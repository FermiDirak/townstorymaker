// @ts-ignore The build makes this file, so it isn't there before the first one.
import site from './.open-next/worker.js';
import sendApp from './shop/sendApp';
import sendVideo from './shop/sendVideo';

/** What Cloudflare runs. Next.js answers everything except big files, which it can't send in parts. */
export default {
  async fetch(request: Request, env: CloudflareEnv, context: unknown): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice('www.'.length);
      return Response.redirect(url.href, 308);
    }
    if (url.pathname.endsWith('.mp4')) return sendVideo(request, env.ASSETS as unknown as Pick<typeof globalThis, 'fetch'>);
    if (request.method === 'GET' && url.pathname === '/download/file') return sendApp(request, env.DOWNLOADS);
    return site.fetch(request, env, context);
  },
};
