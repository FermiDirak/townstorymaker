#!/usr/bin/env node
import { version } from '../package.json';
import CommandLine from './CommandLine';
import StudioApp from './StudioApp';
import { commands } from './commands';

const isInteractive = process.stderr.isTTY;
const printProgress = (line: string) => {
  if (isInteractive) process.stderr.write(`\r\x1b[K${line}`);
};
const finishProgress = () => {
  if (isInteractive) process.stderr.write('\r\x1b[K');
};

const commandLine = new CommandLine(commands, version, {
  currentFolder: process.cwd(),
  app: new StudioApp(printProgress),
  terminal: {
    printProgress,
    print: (line) => {
      finishProgress();
      process.stdout.write(`${line}\n`);
    },
    printError: (line) => {
      finishProgress();
      process.stderr.write(`${line}\n`);
    },
  },
});

process.exitCode = await commandLine.run(process.argv.slice(2));
