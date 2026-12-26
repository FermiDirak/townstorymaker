import { expect, test } from 'bun:test';
import Episode from '../Episode';
import Script from '../Script';
import catalog from '../catalog';
import matchScript from '../matchScript';
import starterFiles from '../starter/starterFiles';

const files = starterFiles('No Sitting');
const guides = Object.keys(files).filter((name) => name.startsWith('references/'));

/** The files in the example guide: a heading with the name, then a code block. */
function exampleFiles(): Record<string, string> {
  const sections = files['references/episode-example.md'].matchAll(/^## `(.+)`$[\s\S]*?^```\w+\n([\s\S]*?)^```$/gm);
  return Object.fromEntries([...sections].map(([, name, text]) => [name, text]));
}

test('the instructions say when to read each guide', () => {
  guides.forEach((name) => expect(files['AGENTS.md']).toContain(`\`${name.replace('references/', '')}\``));
});

test('guides only mention guides that exist', () => {
  const mentioned = guides.flatMap((name) => files[name].match(/`[\w-]+\.md`/g) ?? []).map((name) => name.slice(1, -1));
  const known = [...Object.keys(files), 'direction.md'].map((name) => name.replace('references/', ''));
  expect(mentioned.filter((name) => !known.includes(name))).toEqual([]);
});

test('the catalogue covers everything built in', () => {
  const { cameras: _, ...kinds } = catalog;
  const names = Object.values(kinds).flatMap((items) => Object.keys(items));
  expect(names.filter((name) => !files['references/catalogue.md'].includes(`\`${name}\``))).toEqual([]);
});

test('the example is complete and its shots cover its script', () => {
  const example = exampleFiles();
  const { shots } = Episode.parse(example['episode.json']);
  expect(matchScript(Script.parse(example['script.md']), shots).problems).toEqual([]);
  expect(shots.filter(({ id }) => !example[`shots/${id}.ts`])).toEqual([]);
});
