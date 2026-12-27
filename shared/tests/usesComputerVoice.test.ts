import { expect, test } from 'bun:test';
import Episode from '../Episode';
import Script from '../Script';
import usesComputerVoice from '../usesComputerVoice';

const script = Script.parse('Umbrellas are illegal.\n\nYou get wet.');
const recorded = [
  { id: 'illegal', says: 'Umbrellas are illegal.', voice: 'voice/illegal.mp3' },
  { id: 'wet', says: 'You get wet.', voice: 'voice/wet.mp3' },
];
const silent = recorded.map(({ id, says }) => ({ id, says }));

function check(shots: unknown[], voice?: unknown): boolean {
  return usesComputerVoice(script, Episode.parse(JSON.stringify({ version: 1, title: 'Test', shots, voice })));
}

test('the computer reads lines that have no recording', () => {
  expect(check(silent)).toBe(true);
  expect(check([recorded[0], silent[1]])).toBe(true);
  expect(check(silent, { command: 'say -v Samantha -f {input} -o {output}' })).toBe(true);
});

test('recordings and other voice tools are not the computer’s voice', () => {
  expect(check(recorded)).toBe(false);
  expect(check(recorded, { command: 'say -f {input} -o {output}' })).toBe(false);
  expect(check(silent, { files: ['assets/me.mp3'] })).toBe(false);
  expect(check(silent, { command: 'essay-reader {input} {output}' })).toBe(false);
});
