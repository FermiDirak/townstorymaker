import { TraceMap, originalPositionFor } from '@jridgewell/trace-mapping';
import * as THREE from 'three';
import errorMessage from '../../../../../shared/errorMessage';
import type { CompiledCode } from '../../../bridge/bridge';
import * as townstorymaker from '../../../engine';
import ShotError from './ShotError';

type Exports = Record<string, unknown>;

const MODULES: Record<string, unknown> = { three: THREE, townstorymaker };
const WRAPPER_START = '(function(require,module,exports){';

function requireModule(name: string): unknown {
  if (name in MODULES) return MODULES[name];
  throw new Error(`Can't import "${name}". Use "townstorymaker", "three" or your own files.`);
}

export default function runCode(file: string, code: string): Exports {
  const source = `${WRAPPER_START}${code}\n})\n//# sourceURL=tsmaker-code/${encodeURI(file)}.js`;
  const run = (0, eval)(source) as (
    require: typeof requireModule, module: { exports: Exports }, exports: Exports,
  ) => void;
  const module: { exports: Exports } = { exports: {} };
  run(requireModule, module, module.exports);
  return module.exports;
}

export function describeCodeError(error: unknown, file: string, { sourceMap }: CompiledCode): string {
  const message = errorMessage(error);
  if (error instanceof ShotError) return message;
  const stack = error instanceof Error ? error.stack ?? '' : '';
  const frame = /tsmaker-code\/\S+\.js:(\d+):(\d+)/.exec(stack);
  if (!frame || !sourceMap) return `${file}: ${message}`;
  const line = Number(frame[1]);
  const column = Number(frame[2]) - 1 - (line === 1 ? WRAPPER_START.length : 0);
  const original = originalPositionFor(new TraceMap(sourceMap), { line, column: Math.max(0, column) });
  if (original.source === null) return `${file}: ${message}`;
  const originalFile = new URL(original.source, `file:///${file}`).pathname.slice(1);
  return `${decodeURI(originalFile)}:${original.line}:${original.column + 1}: ${message}`;
}
