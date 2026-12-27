import { app, session } from 'electron';
import { join } from 'node:path';
import icon from '../../resources/icon.png?asset';
import AppMenu from './AppMenu';
import AppUpdater from './AppUpdater';
import CommandServer from './CommandServer';
import DevSession from './DevSession';
import ProjectAssets from './ProjectAssets';
import RecentProjects from './RecentProjects';
import RenderWorker from './RenderWorker';
import StudioCommands from './StudioCommands';
import Viewer from './Viewer';
import attempt from './attempt';
import addCommandLineTool from './commandLineTool';
import devServerURL from './devServerURL';
import moveToApplications from './moveToApplications';
import { createSharedAssets } from './sharedAssets';

const BACKGROUND_FLAG = '--background';
const DEAD_PROXY = 'http://127.0.0.1:9';
const IDLE_CHECK_MS = 60_000;
const IDLE_CHECKS_BEFORE_QUIT = 10;
const DEV_RESTART_TIMEOUT_MS = 5000;
const DEV_RESTART_POLL_MS = 50;

app.setName('TownStorymaker Studio');
if (process.env.TSMAKER_HOME) app.setPath('userData', join(process.env.TSMAKER_HOME, 'app'));
ProjectAssets.registerScheme();

async function isOnlyInstance(): Promise<boolean> {
  const deadline = Date.now() + (devServerURL ? DEV_RESTART_TIMEOUT_MS : 0);
  while (!app.requestSingleInstanceLock()) {
    if (Date.now() >= deadline) return false;
    await new Promise((resolve) => { setTimeout(resolve, DEV_RESTART_POLL_MS); });
  }
  return true;
}

async function resumeDevSession(viewer: Viewer): Promise<void> {
  const session = new DevSession(join(app.getPath('userData'), 'dev-session.json'), process.ppid);
  let resuming = session.restore();
  app.on('before-quit', () => {
    session.save(resuming ?? { folder: viewer.folder, shotId: viewer.position?.shotId ?? null });
    app.exit();
  });
  if (resuming?.folder) await viewer.open(resuming.folder);
  if (resuming?.shotId) await viewer.go(resuming.shotId).catch(() => {});
  resuming = null;
}

async function start(): Promise<void> {
  await session.defaultSession.setProxy({ mode: 'fixed_servers', proxyRules: DEAD_PROXY });
  const assets = new ProjectAssets();
  const worker = new RenderWorker();
  const recentProjects = new RecentProjects(join(app.getPath('userData'), 'recent-projects.json'));
  const updater = new AppUpdater();
  const viewer = new Viewer(assets, worker, recentProjects, updater);
  const menu = new AppMenu(viewer, recentProjects);
  viewer.onChange = () => menu.update();
  menu.update();
  const commands = new StudioCommands(viewer, worker, assets);
  let idleChecks = 0;
  const server = new CommandServer((request, onProgress) => {
    idleChecks = 0;
    return commands.handle(request, onProgress);
  });

  try {
    createSharedAssets();
  } catch (error) {
    console.error("Can't add the shared assets.", error);
  }
  assets.serve();
  server.listen();
  try {
    addCommandLineTool();
  } catch (error) {
    console.error("Can't add the tsmaker command.", error);
  }
  updater.start();
  app.on('activate', () => viewer.show());
  app.on('second-instance', (_event, args) => {
    if (!devServerURL && !args.includes(BACKGROUND_FLAG)) viewer.show();
  });
  app.on('will-quit', () => server.close());

  if (!process.argv.includes(BACKGROUND_FLAG)) {
    if (devServerURL) await attempt(() => resumeDevSession(viewer));
    viewer.show();
    return;
  }
  app.dock?.hide();
  setInterval(() => {
    idleChecks = viewer.isOpen || worker.isBusy ? 0 : idleChecks + 1;
    if (idleChecks >= IDLE_CHECKS_BEFORE_QUIT) app.quit();
  }, IDLE_CHECK_MS);
}

void isOnlyInstance().then(async (isOnly) => {
  if (!isOnly) {
    app.quit();
    return;
  }
  await app.whenReady();
  if (!app.isPackaged) app.dock?.setIcon(icon);
  if (!process.argv.includes(BACKGROUND_FLAG) && await moveToApplications()) return;
  await start();
});

app.on('window-all-closed', () => {});
