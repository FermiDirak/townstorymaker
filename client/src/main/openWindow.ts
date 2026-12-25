import { BrowserWindow, type BrowserWindowConstructorOptions } from 'electron';
import { join } from 'node:path';
import devServerURL from './devServerURL';

interface PageOptions extends Omit<BrowserWindowConstructorOptions, 'webPreferences'> {
  isThrottledInBackground?: boolean;
  onDevReload?: (window: BrowserWindow) => void;
}

export default function openWindow(
  page: 'viewer' | 'worker',
  {
    isThrottledInBackground = true,
    onDevReload = ({ webContents }) => webContents.reload(),
    ...options
  }: PageOptions,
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
  window.webContents.on('will-navigate', (event) => {
    event.preventDefault();
    if (devServerURL && event.url === window.webContents.getURL()) onDevReload(window);
  });
  if (devServerURL) void window.loadURL(`${devServerURL}#${page}`);
  else void window.loadFile(join(import.meta.dirname, '../renderer/index.html'), { hash: page });
  return window;
}
