import { build, type BuildFailure, type Message } from 'esbuild';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { CompiledCode } from '../bridge/bridge';
import { SHARED_ASSETS, sharedAssetsFolder } from './sharedAssets';

function describe({ text, location }: Message): string {
  return location ? `${location.file}:${location.line}:${location.column + 1}: ${text}` : text;
}

function isBuildFailure(error: unknown): error is BuildFailure {
  return error instanceof Error && 'errors' in error;
}

export default async function compileCode(folder: string, file: string): Promise<CompiledCode> {
  const path = join(folder, file);
  if (!existsSync(path)) return { code: null, sourceMap: null, error: null };
  try {
    const { outputFiles } = await build({
      absWorkingDir: folder,
      entryPoints: [path],
      outfile: path.replace(/\.ts$/, '.js'),
      bundle: true,
      write: false,
      format: 'cjs',
      platform: 'browser',
      target: 'chrome140',
      loader: {
        '.obj': 'text', '.png': 'dataurl', '.jpg': 'dataurl', '.webp': 'dataurl',
      },
      alias: { [SHARED_ASSETS]: sharedAssetsFolder() },
      external: ['townstorymaker', 'three'],
      sourcemap: 'external',
      logLevel: 'silent',
      tsconfigRaw: {},
    });
    const [sourceMap, code] = ['.map', '.js'].map((extension) => (
      outputFiles.find((output) => output.path.endsWith(extension))!.text
    ));
    return { code, sourceMap, error: null };
  } catch (error) {
    const message = isBuildFailure(error) ? error.errors.map(describe).join('\n') : String(error);
    return { code: null, sourceMap: null, error: message };
  }
}
