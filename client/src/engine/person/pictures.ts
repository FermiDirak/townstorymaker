const pictures = new Map<string, Promise<HTMLImageElement>>();
const loading = new Set<Promise<unknown>>();
const failures: unknown[] = [];

/** Pictures load in the background, so making a character stays simple. A shot waits for them with `picturesReady`. */
export function whenLoaded(urls: string[], use: (images: HTMLImageElement[]) => void): void {
  const work: Promise<unknown> = Promise.all(urls.map((url) => {
    const image = pictures.get(url) ?? loadPicture(url);
    pictures.set(url, image);
    return image;
  })).then(use).catch((error: unknown) => failures.push(error)).finally(() => loading.delete(work));
  loading.add(work);
}

export async function picturesReady(): Promise<void> {
  await Promise.all(loading);
  if (failures.length > 0) throw failures.splice(0)[0];
}

async function loadPicture(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch {
    pictures.delete(url);
    throw new Error('Can\'t open a picture. Import a .png or .jpg file, such as import shirt from \'./shirt.png\'.');
  }
  return image;
}
