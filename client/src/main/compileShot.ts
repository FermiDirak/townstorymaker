import { build, type BuildFailure, type Message } from 'esbuild';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { CompiledShot } from '../bridge/bridge';

function describe({ text, location }: Message): string {
  return location ? `${location.file}:${location.line}:${location.column + 1}: ${text}` : text;
}

function isBuildFailure(error: unknown): error is BuildFailure {
  return error instanceof Error && 'errors' in error;
}

export default async function compileShot(folder: string, shotId: string): Promise<CompiledShot> {
  const path = join(folder, 'shots', `${shotId}.ts`);
  if (!existsSync(path)) return { code: null, sourceMap: null, error: null };
  try {
    const { outputFiles } = await build({
      absWorkingDir: folder,
      entryPoints: [path],
      outfile: join(folder, 'shots', `${shotId}.js`),
      bundle: true,
      write: false,
      format: 'cjs',
      platform: 'browser',
      target: 'chrome140',
      external: ['townstorymaker', 'three'],
      sourcemap: 'external',
      logLevel: 'silent',
      tsconfigRaw: {},
    });
    const [sourceMap, code] = ['.map', '.js'].map((extension) => (
      outputFiles.find((file) => file.path.endsWith(extension))!.text
    ));
    return { code, sourceMap, error: null };
  } catch (error) {
    const message = isBuildFailure(error) ? error.errors.map(describe).join('\n') : String(error);
    return { code: null, sourceMap: null, error: message };
  }
}
