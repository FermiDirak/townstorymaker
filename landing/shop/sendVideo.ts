import byteRange from './byteRange';

type Assets = Pick<typeof globalThis, 'fetch'>;

/** By ETag, which changes with the file. */
const sizes = new Map<string, number>();

/** Cloudflare doesn't say how big a file is, so this reads it once to find out. */
async function measure(url: string, etag: string, assets: Assets): Promise<number> {
  let size = sizes.get(etag);
  if (size === undefined) {
    size = 0;
    const reader = (await assets.fetch(new Request(url))).body!.getReader();
    for (let next = await reader.read(); !next.done; next = await reader.read()) size += next.value.length;
    sizes.set(etag, size);
  }
  return size;
}

/** Sends a video from public/. Safari only plays videos it can ask for in parts, which Cloudflare doesn't do for these files. */
export default async function sendVideo(request: Request, assets: Assets): Promise<Response> {
  const file = await assets.fetch(new Request(request.url, { method: request.method }));
  const etag = file.headers.get('ETag');
  if (!file.ok || !file.body || !etag) return file;
  const size = await measure(request.url, etag, assets);
  const headers = new Headers(file.headers);
  headers.set('Accept-Ranges', 'bytes');
  const range = byteRange(request, size);
  if (!range) return new Response(file.body, { headers });

  const { start, end } = range;
  let position = 0;
  const part = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      const wanted = chunk.subarray(Math.max(0, start - position), Math.max(0, end + 1 - position));
      position += chunk.length;
      if (wanted.length > 0) controller.enqueue(wanted);
      if (position > end) controller.terminate();
    },
  });
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(file.body.pipeThrough(part), { status: 206, headers });
}
