import { createHmac, timingSafeEqual } from 'node:crypto';

export enum System {
  Mac = 'mac',
  Windows = 'windows',
}

/** Long enough to start the download, or to pick it up again after the Wi-Fi drops. */
const MINUTES = 10;

const sign = (system: string, expires: string) => (
  createHmac('sha256', process.env.DOWNLOADS_SECRET!).update(`${system}.${expires}`).digest('base64url')
);

/** A link to the app that stops working after a few minutes. */
export default function downloadLink(system: System): string {
  const expires = String(Date.now() + MINUTES * 60_000);
  return `/download/file?${new URLSearchParams({ system, expires, key: sign(system, expires) })}`;
}

/** Which app a link is for, or null if we didn't make it or it's too old. */
export function readDownloadLink(params: URLSearchParams): System | null {
  const [system, expires, key] = ['system', 'expires', 'key'].map((name) => params.get(name) ?? '');
  const expected = Buffer.from(sign(system, expires));
  const actual = Buffer.from(key);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  return Number(expires) > Date.now() ? system as System : null;
}
