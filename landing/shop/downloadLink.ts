import { AwsClient } from 'aws4fetch';

const FILE = 'TownStorymaker-Studio.dmg';
/** Long enough to start the download. One that's already going can finish. */
const SECONDS = 10 * 60;

/** A link to the app in our private storage, which stops working after a few minutes. */
export default async function downloadLink(): Promise<string> {
  const storage = new AwsClient({
    accessKeyId: process.env.DOWNLOADS_KEY_ID!,
    secretAccessKey: process.env.DOWNLOADS_KEY_SECRET!,
    service: 's3',
    region: 'auto',
  });
  const url = new URL(`/${process.env.DOWNLOADS_BUCKET}/${FILE}`, process.env.DOWNLOADS_URL);
  url.searchParams.set('X-Amz-Expires', String(SECONDS));
  const { url: link } = await storage.sign(url, { aws: { signQuery: true } });
  return link;
}
