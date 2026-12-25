import { parseArgs, type ParseArgsConfig } from 'node:util';
import errorMessage from '../../shared/errorMessage';
import formatRows from './formatRows';
import type StudioApp from './StudioApp';
import UsageError from './UsageError';

export interface CommandArgument {
  name: string;
  isOptional?: boolean;
}

export interface CommandOption {
  name: string;
  valueName?: string;
  summary: string;
}

export interface CommandInput {
  args: string[];
  options: Record<string, string | boolean | undefined>;
}

export interface Terminal {
  print(line: string): void;
  printProgress(line: string): void;
  printError(line: string): void;
}

export interface CommandContext {
  terminal: Terminal;
  currentFolder: string;
  app: Pick<StudioApp, 'send'>;
}

export interface CommandDefinition {
  name: string;
  summary: string;
  args?: CommandArgument[];
  options?: CommandOption[];
  run(input: CommandInput, context: CommandContext): Promise<void>;
}

export default class Command {
  readonly name: string;

  readonly summary: string;

  readonly run: CommandDefinition['run'];

  private readonly args: CommandArgument[];

  private readonly options: CommandOption[];

  constructor({
    name, summary, args = [], options = [], run,
  }: CommandDefinition) {
    this.name = name;
    this.summary = summary;
    this.args = args;
    this.options = options;
    this.run = run;
  }

  get usage(): string {
    const args = this.args.map(({ name, isOptional }) => (isOptional ? `[${name}]` : `<${name}>`));
    return ['tsmaker', this.name, ...args].join(' ');
  }

  get help(): string {
    const lines = [this.summary, '', `Usage: ${this.usage}`];
    if (this.options.length > 0) {
      const rows = this.options.map(({ name, valueName, summary }) => (
        [valueName ? `--${name} <${valueName}>` : `--${name}`, summary] as const
      ));
      lines.push('', 'Options:', ...formatRows(rows));
    }
    return lines.join('\n');
  }

  parse(rawArgs: string[]): CommandInput {
    const { positionals, values } = this.parseRawArgs(rawArgs);
    const missing = this.args.slice(positionals.length).find(({ isOptional }) => !isOptional);
    if (missing) throw new UsageError(`Missing <${missing.name}>.\nUsage: ${this.usage}`);
    if (positionals.length > this.args.length) {
      throw new UsageError(`Unexpected "${positionals[this.args.length]}".\nUsage: ${this.usage}`);
    }
    return { args: positionals, options: values };
  }

  private parseRawArgs(rawArgs: string[]) {
    const options: ParseArgsConfig['options'] = Object.fromEntries(
      this.options.map(({ name, valueName }) => [name, { type: valueName ? 'string' : 'boolean' }]),
    );
    try {
      const { positionals, values } = parseArgs({ args: rawArgs, options, allowPositionals: true });
      return { positionals, values: values as CommandInput['options'] };
    } catch (error) {
      throw new UsageError(`${errorMessage(error)}\nRun "tsmaker ${this.name} --help" to see its options.`);
    }
  }
}
