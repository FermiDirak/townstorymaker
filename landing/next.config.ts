import { join } from 'node:path';
import type { NextConfig } from 'next';

const config: NextConfig = {
  // The live town uses the app's own engine from ../client, with this folder's copy of three.
  turbopack: {
    root: join(import.meta.dirname, '..'),
    resolveAlias: { three: './node_modules/three', 'three/addons/*': './node_modules/three/examples/jsm/*' },
  },
};

export default config;
