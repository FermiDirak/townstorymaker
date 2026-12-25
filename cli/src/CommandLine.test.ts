import { expect, test } from 'bun:test';
import Command, { type CommandInput } from './Command';
import CommandLine from './CommandLine';

async function run(...args: string[]) {
  const inputs: CommandInput[] = [];
  const errors: string[] = [];
  const look = new Command({
    name: 'look',
    summary: 'Save a screenshot',
    args: [{ name: 'shot' }],
    options: [{ name: 'at', valueName: 'word', summary: 'Capture this word' }],
    run: async (input) => { inputs.push(input); },
  });
  const broken = new Command({
    name: 'broken',
    summary: 'Always fails',
    run: () => Promise.reject(new Error('No project here.')),
  });
  const commandLine = new CommandLine([look, broken], '1.2.3', {
    currentFolder: '/',
    app: { send: () => Promise.reject(new Error('No app in tests.')) },
    terminal: { print: () => {}, printProgress: () => {}, printError: (line) => errors.push(line) },
  });
  const exitCode = await commandLine.run(args);
  return { exitCode, errors, inputs };
}

test('passes arguments and options to the command', async () => {
  const { exitCode, inputs } = await run('look', '12', '--at', 'handed');
  expect(exitCode).toBe(0);
  expect(inputs).toEqual([{ args: ['12'], options: { at: 'handed' } }]);
});

test('names the missing argument', async () => {
  const { exitCode, errors, inputs } = await run('look');
  expect(exitCode).toBe(2);
  expect(errors).toEqual(['Missing <shot>.\nUsage: tsmaker look <shot>']);
  expect(inputs).toEqual([]);
});

test('rejects extra arguments and unknown options', async () => {
  expect((await run('look', '12', '13')).errors).toEqual(['Unexpected "13".\nUsage: tsmaker look <shot>']);
  const { exitCode, inputs } = await run('look', '12', '--zoom');
  expect(exitCode).toBe(2);
  expect(inputs).toEqual([]);
});

test('lists the commands when one is unknown', async () => {
  const { exitCode, errors } = await run('lok');
  expect(exitCode).toBe(2);
  expect(errors).toEqual(['Unknown command "lok". Available: look, broken']);
});

test('reports a failed command with a different exit code', async () => {
  const { exitCode, errors } = await run('broken');
  expect(exitCode).toBe(1);
  expect(errors).toEqual(['No project here.']);
});
