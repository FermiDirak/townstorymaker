import { expect, test } from 'bun:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const resources = join(import.meta.dir, '../../client/resources');
const examples = join(resources, 'sharedAssets/examples');

test('the examples that come with the app have every file they use', () => {
  const missing = readdirSync(examples).flatMap((name) => (
    [...readFileSync(join(examples, name), 'utf8').matchAll(/from '(sharedAssets\/[^']+)'/g)]
      .map(([, path]) => path)
      .filter((path) => !existsSync(join(resources, path)) && !existsSync(join(resources, `${path}.ts`)))
  ));
  expect(missing).toEqual([]);
});
