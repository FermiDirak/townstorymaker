import { app, BrowserWindow, type BrowserWindowConstructorOptions } from 'electron';
import { join } from 'node:path';

interface PageOptions extends Omit<BrowserWindowConstructorOptions, 'webPreferences'> {
  isThrottledInBackground?: boolean;
}

export default function openWindow(
  page: 'viewer' | 'worker', { isThrottledInBackground = true, ...options }: PageOptions,
): BrowserWindow {
  const window = new BrowserWindow({
    ...options,
    show: false,
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: isThrottledInBackground,
    },
  });
  window.webContents.setWebRTCIPHandlingPolicy('disable_non_proxied_udp');
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => event.preventDefault());
  const devServerURL = process.env.ELECTRON_RENDERER_URL;
  if (devServerURL && !app.isPackaged) void window.loadURL(`${devServerURL}#${page}`);
  else void window.loadFile(join(import.meta.dirname, '../renderer/index.html'), { hash: page });
  return window;
}
