import { resolve } from 'node:path';
import Project from '../../shared/Project';
import catalog from '../../shared/catalog';
import { APP_PAGES, type AppRequest } from '../../shared/protocol';
import starterFiles from '../../shared/starter/starterFiles';
import Command, { type CommandArgument, type CommandContext } from './Command';
import UsageError from './UsageError';
import formatRows from './formatRows';
import projectCommand from './projectCommand';
import recordVoice from './recordVoice';

const SHOT: CommandArgument = { name: 'shot' };

async function askApp(request: AppRequest, { app, terminal }: CommandContext): Promise<void> {
  const { lines, isSuccess } = await app.send(request);
  if (!isSuccess) throw new Error(lines.join('\n'));
  lines.forEach((line) => terminal.print(line));
}

export const commands: Command[] = [
  new Command({
    name: 'new',
    summary: 'Create a project',
    args: [{ name: 'folder' }],
    run: async ({ args: [folder] }, { currentFolder, terminal }) => {
      const project = Project.create(resolve(currentFolder, folder), starterFiles);
      terminal.print(`Created "${project.episode.title}" in ${project.folder}`);
      terminal.print('Next, write your story in script.md.');
    },
  }),
  new Command({
    name: 'open',
    summary: 'Open a project in the app (default: the current one)',
    args: [{ name: 'folder', isOptional: true }],
    run: async ({ args: [path] }, context) => {
      const { folder } = path === undefined
        ? Project.containing(context.currentFolder)
        : Project.at(resolve(context.currentFolder, path));
      await askApp({ command: 'open', folder }, context);
    },
  }),
  projectCommand({
    name: 'go',
    summary: 'Move the app to a shot, by number or ID',
    args: [SHOT],
    run: async ({ folder, episode }, { args: [shot] }, context) => {
      await askApp({ command: 'go', folder, shotId: episode.findShot(shot).id }, context);
    },
  }),
  projectCommand({
    name: 'play',
    summary: 'Play the video from the start in the app, for the user to watch',
    run: ({ folder }, _input, context) => askApp({ command: 'play', folder }, context),
  }),
  projectCommand({
    name: 'show',
    summary: `Take the user to a page in the app: ${APP_PAGES.join(', ')}`,
    args: [{ name: 'page' }],
    run: async ({ folder }, { args: [name] }, context) => {
      const page = APP_PAGES.find((candidate) => candidate === name);
      if (!page) throw new UsageError(`Unknown page "${name}". Available: ${APP_PAGES.join(', ')}`);
      await askApp({ command: 'show', folder, page }, context);
    },
  }),
  projectCommand({
    name: 'look',
    summary: 'Save a picture of a shot, or of every shot, and print its path',
    args: [{ ...SHOT, isOptional: true }],
    options: [
      { name: 'at', valueName: 'word', summary: 'Capture the moment this word is spoken' },
      { name: 'strip', summary: 'Capture the start, middle and end in one image' },
    ],
    run: async ({ folder, episode }, { args: [shot], options }, context) => {
      const { at, strip: isStrip = false } = options;
      if (shot === undefined && (at !== undefined || isStrip)) {
        throw new UsageError('--at and --strip need a shot.');
      }
      if (at !== undefined && isStrip) throw new UsageError('Use --at or --strip, not both.');
      await askApp({
        command: 'look',
        folder,
        shotId: shot === undefined ? null : episode.findShot(shot).id,
        at: typeof at === 'string' ? at : null,
        isStrip: isStrip === true,
      }, context);
    },
  }),
  projectCommand({
    name: 'where',
    summary: 'Print the shot the app is showing',
    run: ({ folder }, _input, context) => askApp({ command: 'where', folder }, context),
  }),
  new Command({
    name: 'list',
    summary: "List what's available to use, such as poses",
    args: [{ name: 'kind', isOptional: true }],
    run: async ({ args: [kind] }, { terminal }) => {
      const kinds: Record<string, Record<string, string>> = catalog;
      if (kind === undefined) {
        terminal.print(Object.entries(kinds).map(([name, items]) => `${name}: ${Object.keys(items).join(', ')}`).join('\n'));
        return;
      }
      if (!Object.hasOwn(kinds, kind)) {
        throw new UsageError(`Unknown kind "${kind}". Available: ${Object.keys(kinds).join(', ')}`);
      }
      formatRows(Object.entries(kinds[kind])).forEach((row) => terminal.print(row));
    },
  }),
  new Command({
    name: 'music',
    summary: 'List the songs in Your music, which every project can use',
    run: (_input, context) => askApp({ command: 'music' }, context),
  }),
  projectCommand({
    name: 'voice',
    summary: 'Voice any lines without a recording, and find when each word is spoken',
    run: async (project, _input, context) => {
      if (project.script.words.length === 0) throw new Error('script.md has no story yet.');
      const { files: recordings } = project.episode.voice;
      let files: (string | null)[] | undefined = recordings;
      if (!files) {
        const recorded = await recordVoice(project, (line) => context.terminal.printProgress(line));
        files = recorded.files;
        const count = files.filter((file) => file !== null).length;
        const kept = recorded.newCount < count ? " The rest hadn't changed." : '';
        context.terminal.print(count === 0
          ? 'Every line has its own recording.'
          : `Recorded ${recorded.newCount} of ${count} paragraphs with the ${project.episode.voice.command ? 'voice command' : "computer's voice"}.${kept}`);
      }
      await askApp({ command: 'align', folder: project.folder, files }, context);
    },
  }),
  projectCommand({
    name: 'check',
    summary: 'Find script mismatches, broken shots, missing files and hidden faces',
    run: ({ folder }, _input, context) => askApp({ command: 'check', folder }, context),
  }),
  projectCommand({
    name: 'render',
    summary: 'Export the video and print its path',
    options: [{ name: 'out', valueName: 'file', summary: 'Where to save it (default: renders/<title>.mp4)' }],
    run: async ({ folder, renderPath }, { options: { out } }, context) => {
      const outputPath = typeof out === 'string' ? resolve(context.currentFolder, out) : renderPath;
      if (!outputPath.endsWith('.mp4')) throw new UsageError('--out must end in .mp4.');
      await askApp({ command: 'render', folder, outputPath }, context);
    },
  }),
];
