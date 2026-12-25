import {
  app, dialog, Menu, type MenuItemConstructorOptions,
} from 'electron';
import { basename, dirname } from 'node:path';
import errorMessage from '../../../shared/errorMessage';
import type RecentProjects from './RecentProjects';
import type Viewer from './Viewer';

type MenuAction = () => void | Promise<void>;

const IS_MAC = process.platform === 'darwin';

export default class AppMenu {
  constructor(
    private readonly viewer: Viewer,
    private readonly recentProjects: RecentProjects,
  ) {}

  update(): void {
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      ...(IS_MAC ? [{ role: 'appMenu' as const }] : []),
      { label: 'File', submenu: this.fileItems },
      { role: 'editMenu' },
      app.isPackaged
        ? { label: 'View', submenu: [{ role: 'togglefullscreen' }] }
        : { role: 'viewMenu' },
      { role: 'windowMenu' },
    ]));
  }

  private get fileItems(): MenuItemConstructorOptions[] {
    const { viewer } = this;
    const isProjectOpen = viewer.folder !== null;
    return [
      AppMenu.item('New Project…', () => viewer.createProject(), { accelerator: 'CmdOrCtrl+N' }),
      AppMenu.item('Open…', () => viewer.chooseProject(), { accelerator: 'CmdOrCtrl+O' }),
      { label: 'Open Recent', submenu: this.recentItems },
      { type: 'separator' },
      AppMenu.item('Open Script', () => viewer.openScript(), { enabled: isProjectOpen }),
      AppMenu.item(IS_MAC ? 'Show Project in Finder' : 'Show Project Folder', () => viewer.showProjectFolder(), { enabled: isProjectOpen }),
      { type: 'separator' },
      AppMenu.item('Export Video', () => viewer.exportVideo(), {
        accelerator: 'CmdOrCtrl+E', enabled: viewer.isExportable,
      }),
      AppMenu.item('Show Exported Video', () => viewer.showExport(), { enabled: viewer.isExported }),
      { type: 'separator' },
      AppMenu.item('Close Project', () => viewer.closeProject(), {
        accelerator: 'CmdOrCtrl+Shift+W', enabled: isProjectOpen,
      }),
      { role: 'close', label: 'Close Window' },
      ...(IS_MAC ? [] : [{ type: 'separator' as const }, { role: 'quit' as const }]),
    ];
  }

  private get recentItems(): MenuItemConstructorOptions[] {
    const { folders } = this.recentProjects;
    const names = folders.map((folder) => basename(folder));
    return [
      ...folders.map((folder, index) => {
        const isAmbiguous = names.indexOf(names[index]) !== names.lastIndexOf(names[index]);
        const label = isAmbiguous ? `${names[index]} (${dirname(folder)})` : names[index];
        return AppMenu.item(label, () => this.viewer.open(folder));
      }),
      ...(folders.length > 0 ? [{ type: 'separator' as const }] : []),
      AppMenu.item('Clear Menu', () => {
        this.recentProjects.clear();
        this.update();
      }, { enabled: folders.length > 0 }),
    ];
  }

  private static item(
    label: string, action: MenuAction, options: MenuItemConstructorOptions = {},
  ): MenuItemConstructorOptions {
    return { ...options, label: label.replaceAll('&', '&&'), click: () => void AppMenu.run(action) };
  }

  private static async run(action: MenuAction): Promise<void> {
    try {
      await action();
    } catch (error) {
      dialog.showErrorBox("That didn't work", errorMessage(error));
    }
  }
}
