import errorMessage from '../../../../../shared/errorMessage';
import type { AssetFile, AssetLibrary } from '../../../bridge/bridge';
import FrameRenderer from '../../../engine/FrameRenderer';
import assetURL from '../episode/assetURL';
import loadModel from '../episode/loadModel';
import runCode, { describeCodeError } from '../episode/runCode';
import AssetScene, { type Acting, type MakeAsset } from './AssetScene';
import readableName from './readableName';

export enum AssetKind {
  Character = 'character',
  Object = 'object',
  Sound = 'sound',
}

export interface Asset {
  assetId: string;
  name: string;
  title: string;
  path: string;
  isExample: boolean;
  kind: AssetKind;
  thumbnailURL: string | null;
  error: string | null;
  make: MakeAsset | null;
}

interface GalleryState {
  assets: Asset[];
  isLoading: boolean;
}

interface LoadedFile {
  key: string;
  assets: Asset[];
}

const THUMBNAIL_SIZE = 288;
const THUMBNAIL_TIME = 1;
const NO_ASSETS: GalleryState = { assets: [], isLoading: true };

/** Something like `wearHat(person, hat)` works on other things, so there's nothing to show on its own. */
function isHelper(make: { length: number }): boolean {
  return make.length > 1;
}

/**
 * Agents write assets as `clock()`, `clock({ scene })` or `clock(scene)`. Ones that don't need anything get nothing,
 * because it would replace their first option, such as a count. For the rest, the only way to know is to try.
 */
function waysToMake(asset: MakeAsset): MakeAsset[] {
  const make = asset as (input?: unknown) => unknown;
  return make.length === 0 ? [() => make()] : [(tools) => make(tools), ({ scene }) => make(scene)];
}

export default class AssetGallery {
  private state = NO_ASSETS;

  private library: AssetLibrary | null = null;

  private renderer: FrameRenderer | null = null;

  private loadedFiles = new Map<string, LoadedFile>();

  private readonly listeners = new Set<() => void>();

  getState = (): GalleryState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  async load(library: AssetLibrary): Promise<void> {
    if (library === this.library) return;
    if (library.assetURL !== this.library?.assetURL) this.loadedFiles.clear();
    this.library = library;
    this.publish(true);
    for (const file of library.files) {
      const key = JSON.stringify([file.modifiedAt, file.compiled?.code, file.compiled?.error]);
      if (this.loadedFiles.get(file.path)?.key !== key) {
        const assets = await this.open(file);
        if (library !== this.library) return;
        this.loadedFiles.set(file.path, { key, assets });
        this.publish(true);
        await new Promise((resolve) => { setTimeout(resolve); });
        if (library !== this.library) return;
      }
    }
    this.publish(false);
  }

  buildScene(make: MakeAsset, acting?: Acting): Promise<AssetScene | null> {
    return AssetScene.build(make, (path) => loadModel(this.urlFor(path), path), acting);
  }

  urlFor(path: string): string {
    return assetURL(this.library!.assetURL, path);
  }

  private publish(isLoading: boolean): void {
    const assets = this.library!.files.flatMap(({ path }) => this.loadedFiles.get(path)?.assets ?? []);
    this.state = { assets, isLoading };
    this.listeners.forEach((listener) => listener());
  }

  private async open(file: AssetFile): Promise<Asset[]> {
    const { path, isExample, compiled } = file;
    const fileName = path.replace(/^(sharedAssets\/examples|assets)\//, '').replace(/\.\w+$/, '');
    const asset: Asset = {
      assetId: path,
      name: fileName,
      title: readableName(fileName),
      path,
      isExample,
      kind: AssetKind.Object,
      thumbnailURL: null,
      error: null,
      make: null,
    };
    if (path.toLowerCase().endsWith('.glb')) {
      const make: MakeAsset = (tools) => tools.loadModel(path);
      const model = await this.photograph({ ...asset, make }, errorMessage);
      return [model ?? { ...asset, error: 'This model is empty.' }];
    }
    if (!compiled) return [{ ...asset, kind: AssetKind.Sound }];
    if (compiled.code === null) return [{ ...asset, error: compiled.error }];
    const describe = (error: unknown) => describeCodeError(error, path, compiled);
    let makers: [string, MakeAsset][];
    try {
      makers = Object.entries(runCode(path, compiled.code))
        .filter((entry): entry is [string, MakeAsset] => typeof entry[1] === 'function' && !isHelper(entry[1]));
    } catch (error) {
      return [{ ...asset, error: describe(error) }];
    }
    const assets: Asset[] = [];
    for (const [exportName, make] of makers) {
      const name = exportName === 'default' ? fileName : exportName;
      const named = {
        ...asset, assetId: `${path}#${exportName}`, name, title: readableName(name),
      };
      let photographed: Asset | null = null;
      for (const way of waysToMake(make)) {
        photographed = await this.photograph({ ...named, make: way }, describe);
        if (!photographed?.error) break;
      }
      // If nothing worked, it probably needs something only a shot can give it, such as a person.
      const isUnusable = make.length > 0 && photographed?.error;
      if (photographed && !isUnusable) assets.push(photographed);
    }
    return assets;
  }

  private async photograph(asset: Asset, describe: (error: unknown) => string): Promise<Asset | null> {
    try {
      const scene = await this.buildScene(asset.make!);
      if (!scene) return null;
      const kind = scene.isCharacter ? AssetKind.Character : AssetKind.Object;
      this.renderer ??= new FrameRenderer(THUMBNAIL_SIZE, THUMBNAIL_SIZE);
      scene.draw(this.renderer, THUMBNAIL_TIME);
      const thumbnailURL = this.renderer.canvas.toDataURL('image/jpeg', 0.88);
      scene.dispose();
      return { ...asset, kind, thumbnailURL };
    } catch (error) {
      return { ...asset, error: describe(error) };
    }
  }
}
