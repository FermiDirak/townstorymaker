import { app } from 'electron';

const devServerURL = app.isPackaged ? undefined : process.env.ELECTRON_RENDERER_URL;

export default devServerURL;
