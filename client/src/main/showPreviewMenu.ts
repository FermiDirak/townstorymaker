import { Menu, type BrowserWindow } from 'electron';
import { PreviewAction, type PreviewMenuState } from '../bridge/bridge';

/** Shows the video's right-click menu, and returns what was picked. */
export default function showPreviewMenu(
  window: BrowserWindow, { isScreenshotReady, isShowingTikTok }: PreviewMenuState,
): Promise<PreviewAction | null> {
  return new Promise((resolve) => {
    Menu.buildFromTemplate([
      {
        label: 'Save Screenshot',
        enabled: isScreenshotReady,
        click: () => resolve(PreviewAction.SaveScreenshot),
      },
      { type: 'separator' },
      {
        label: 'Show TikTok UI',
        type: 'checkbox',
        checked: isShowingTikTok,
        click: () => resolve(PreviewAction.ToggleTikTok),
      },
    ]).popup({ window, callback: () => resolve(null) });
  });
}
