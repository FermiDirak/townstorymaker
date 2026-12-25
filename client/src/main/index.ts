import { app, session } from 'electron';
import { join } from 'node:path';
import AppMenu from './AppMenu';
import CommandServer from './CommandServer';
import ProjectAssets from './ProjectAssets';
import RecentProjects from './RecentProjects';
import RenderWorker from './RenderWorker';
import StudioCommands from './StudioCommands';
import Viewer from './Viewer';

const BACKGROUND_FLAG = '--background';
const DEAD_PROXY = 'http://127.0.0.1:9';
const IDLE_CHECK_MS = 60_000;
const IDLE_CHECKS_BEFORE_QUIT = 10;

app.setName('TownStorymaker Studio');
if (process.env.TSMAKER_HOME) app.setPath('userData', join(process.env.TSMAKER_HOME, 'app'));
ProjectAssets.registerScheme();

async function start(): Promise<void> {
  await session.defaultSession.setProxy({ mode: 'fixed_servers', proxyRules: DEAD_PROXY });
  const assets = new ProjectAssets();
  const worker = new RenderWorker();
  const recentProjects = new RecentProjects(join(app.getPath('userData'), 'recent-projects.json'));
  const viewer = new Viewer(assets, worker, recentProjects);
  const menu = new AppMenu(viewer, recentProjects);
  viewer.onChange = () => menu.update();
  menu.update();
  const commands = new StudioCommands(viewer, worker, assets);
  let idleChecks = 0;
  const server = new CommandServer((request, onProgress) => {
    idleChecks = 0;
    return commands.handle(request, onProgress);
  });

  assets.serve();
  server.listen();
  app.on('activate', () => viewer.openLastProject());
  app.on('second-instance', (_event, args) => {
    if (!args.includes(BACKGROUND_FLAG)) viewer.openLastProject();
  });
  app.on('will-quit', () => server.close());

  if (!process.argv.includes(BACKGROUND_FLAG)) {
    viewer.openLastProject();
    return;
  }
  app.dock?.hide();
  setInterval(() => {
    idleChecks = viewer.isOpen || worker.isBusy ? 0 : idleChecks + 1;
    if (idleChecks >= IDLE_CHECKS_BEFORE_QUIT) app.quit();
  }, IDLE_CHECK_MS);
}

if (app.requestSingleInstanceLock()) void app.whenReady().then(start);
else app.quit();

app.on('window-all-closed', () => {});
