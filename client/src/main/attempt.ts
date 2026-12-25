import { dialog } from 'electron';
import errorMessage from '../../../shared/errorMessage';

export default async function attempt(action: () => void | Promise<void>): Promise<void> {
  try {
    await action();
  } catch (error) {
    dialog.showErrorBox("That didn't work", errorMessage(error));
  }
}
