import errorMessage from '../../shared/errorMessage';
import type Command from './Command';
import type { CommandContext } from './Command';
import formatRows from './formatRows';
import UsageError from './UsageError';

export enum ExitCode {
  Success = 0,
  Failure = 1,
  Usage = 2,
}

const HELP_FLAGS = new Set(['--help', '-h']);
const VERSION_FLAGS = new Set(['--version', '-v']);

export default class CommandLine {
  constructor(
    private readonly commands: Command[],
    private readonly version: string,
    private readonly context: CommandContext,
  ) {}

  async run([commandName, ...rawArgs]: string[]): Promise<ExitCode> {
    if (commandName === undefined || HELP_FLAGS.has(commandName)) {
      this.context.terminal.print(this.help);
      return ExitCode.Success;
    }
    if (VERSION_FLAGS.has(commandName)) {
      this.context.terminal.print(this.version);
      return ExitCode.Success;
    }
    try {
      await this.runCommand(commandName, rawArgs);
      return ExitCode.Success;
    } catch (error) {
      this.context.terminal.printError(errorMessage(error));
      return error instanceof UsageError ? ExitCode.Usage : ExitCode.Failure;
    }
  }

  private async runCommand(commandName: string, rawArgs: string[]): Promise<void> {
    const command = this.commands.find(({ name }) => name === commandName);
    if (!command) {
      const names = this.commands.map(({ name }) => name).join(', ');
      throw new UsageError(`Unknown command "${commandName}". Available: ${names}`);
    }
    if (rawArgs.some((arg) => HELP_FLAGS.has(arg))) {
      this.context.terminal.print(command.help);
      return;
    }
    await command.run(command.parse(rawArgs), this.context);
  }

  private get help(): string {
    return [
      'Make "In this town" videos with TownStorymaker.',
      '',
      'Commands:',
      ...formatRows(this.commands.map(({ usage, summary }) => [usage, summary])),
      '',
      'Run "tsmaker <command> --help" for details.',
    ].join('\n');
  }
}
