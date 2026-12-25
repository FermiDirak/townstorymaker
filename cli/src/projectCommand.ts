import { resolve } from 'node:path';
import Command, {
  type CommandContext, type CommandDefinition, type CommandInput, type CommandOption,
} from './Command';
import Project from '../../shared/Project';

const PROJECT_OPTION: CommandOption = {
  name: 'project',
  valueName: 'folder',
  summary: 'Use this project instead of the one around the current folder',
};

interface ProjectCommandDefinition extends Omit<CommandDefinition, 'run'> {
  run(project: Project, input: CommandInput, context: CommandContext): Promise<void>;
}

export default function projectCommand({
  options = [], run, ...definition
}: ProjectCommandDefinition): Command {
  return new Command({
    ...definition,
    options: [...options, PROJECT_OPTION],
    run: async (input, context) => {
      const { project: folder } = input.options;
      const project = typeof folder === 'string'
        ? Project.at(resolve(context.currentFolder, folder))
        : Project.containing(context.currentFolder);
      await run(project, input, context);
    },
  });
}
