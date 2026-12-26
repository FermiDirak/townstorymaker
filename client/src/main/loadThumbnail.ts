import { popularSongs } from '../bridge/popularSongs';

const TIMEOUT_MS = 10_000;
const loaded = new Map<string, string>();

/** A popular song's YouTube picture. Windows can't go online, so it's fetched here, and only for songs on the list. */
export default async function loadThumbnail(songURL: string): Promise<string | null> {
  if (!popularSongs.some(({ url }) => url === songURL)) return null;
  const saved = loaded.get(songURL);
  if (saved) return saved;
  try {
    const videoId = new URL(songURL).searchParams.get('v');
    const response = await fetch(`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const picture = `data:image/jpeg;base64,${Buffer.from(await response.arrayBuffer()).toString('base64')}`;
    loaded.set(songURL, picture);
    return picture;
  } catch {
    return null;
  }
}
