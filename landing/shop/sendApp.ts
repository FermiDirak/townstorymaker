import { System, readDownloadLink } from './downloadLink';

const FILES: Record<System, string> = {
  [System.Mac]: 'TownStorymaker-Studio.dmg',
  [System.Windows]: 'TownStorymaker-Studio.exe',
};

/** Sends the app from our private storage. Browsers ask for only part of it when they pick up a stopped download. */
export default async function sendApp(request: Request, storage: CloudflareEnv['DOWNLOADS']): Promise<Response> {
  const system = readDownloadLink(new URL(request.url).searchParams);
  if (!system) return new Response('This link is too old. Go back to your download page and press the button again.', { status: 403 });
  const name = FILES[system];
  const size = (await storage.head(name))!.size;
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('Range') ?? '');
  const start = range ? Number(range[1]) : 0;
  const end = Math.min(range?.[2] ? Number(range[2]) : size - 1, size - 1);
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  const file = (await storage.get(name, { range: { offset: start, length: end - start + 1 } }))!;
  return new Response(file.body as unknown as ReadableStream, {
    status: range ? 206 : 200,
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${name}"`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'private, no-store',
      ETag: file.httpEtag,
      ...(range && { 'Content-Range': `bytes ${start}-${end}/${size}` }),
    },
  });
}
