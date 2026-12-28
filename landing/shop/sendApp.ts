import byteRange from './byteRange';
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
  const range = byteRange(request, size);
  const { start, end } = range ?? { start: 0, end: size - 1 };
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
