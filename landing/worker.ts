// @ts-ignore The build makes this file, so it isn't there before the first one.
import site from './.open-next/worker.js';
import sendApp from './shop/sendApp';

/** What Cloudflare runs. Next.js answers everything except the app's download, which is too big to pass through it. */
export default {
  fetch(request: Request, env: CloudflareEnv, context: unknown): Promise<Response> {
    const isDownload = request.method === 'GET' && new URL(request.url).pathname === '/download/file';
    return isDownload ? sendApp(request, env.DOWNLOADS) : site.fetch(request, env, context);
  },
};
