import { app, dialog } from 'electron';
import attempt from './attempt';

/** Updates can't replace the app while it runs from the disk image it came in. Returns whether it's reopening. */
export default async function moveToApplications(): Promise<boolean> {
  if (process.platform !== 'darwin' || !app.isPackaged || app.isInApplicationsFolder()) return false;
  const { response } = await dialog.showMessageBox({
    message: 'Move TownStorymaker Studio to your Applications folder?',
    detail: 'It can only update itself from there.',
    buttons: ['Move to Applications', 'Not Now'],
    defaultId: 0,
    cancelId: 1,
  });
  let isMoving = false;
  if (response === 0) await attempt(() => { isMoving = app.moveToApplicationsFolder(); });
  return isMoving;
}
