import { TraceMap, originalPositionFor } from '@jridgewell/trace-mapping';
import * as THREE from 'three';
import errorMessage from '../../../../../shared/errorMessage';
import type { CompiledShot } from '../../../bridge/bridge';
import * as townstorymaker from '../../../engine';
import type { ShotDefinition } from '../../../engine';
import ShotError from './ShotError';

const MODULES: Record<string, unknown> = { three: THREE, townstorymaker };
const WRAPPER_START = '(function(require,module,exports){';

function requireModule(name: string): unknown {
  if (name in MODULES) return MODULES[name];
  throw new Error(`Can't import "${name}" in a shot. Use "townstorymaker", "three" or your own files.`);
}

export default function runShotCode(shotId: string, code: string): ShotDefinition {
  const source = `${WRAPPER_START}${code}\n})\n//# sourceURL=tsmaker-shot/${shotId}.js`;
  const run = (0, eval)(source) as (
    require: typeof requireModule, module: { exports: { default?: unknown } }, exports: unknown,
  ) => void;
  const module: { exports: { default?: unknown } } = { exports: {} };
  run(requireModule, module, module.exports);
  const definition = module.exports.default;
  if (typeof definition !== 'function') {
    throw new ShotError(`shots/${shotId}.ts must "export default defineShot(...)".`);
  }
  return definition as ShotDefinition;
}

export function describeShotError(error: unknown, shotId: string, { sourceMap }: CompiledShot): string {
  const message = errorMessage(error);
  if (error instanceof ShotError) return message;
  const stack = error instanceof Error ? error.stack ?? '' : '';
  const frame = /tsmaker-shot\/[\w-]+\.js:(\d+):(\d+)/.exec(stack);
  if (!frame || !sourceMap) return `shots/${shotId}.ts: ${message}`;
  const line = Number(frame[1]);
  const column = Number(frame[2]) - 1 - (line === 1 ? WRAPPER_START.length : 0);
  const original = originalPositionFor(new TraceMap(sourceMap), { line, column: Math.max(0, column) });
  if (original.source === null) return `shots/${shotId}.ts: ${message}`;
  const file = original.source.startsWith('../') ? original.source.slice(3) : `shots/${original.source}`;
  return `${file}:${original.line}:${original.column + 1}: ${message}`;
}
