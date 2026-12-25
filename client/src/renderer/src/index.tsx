import '@fontsource/nunito/latin-900.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import AssetGallery from './assets/AssetGallery';
import EpisodePlayer from './episode/EpisodePlayer';
import FrameRenderer from '../../engine/FrameRenderer';
import startWorker from './worker/startWorker';

async function startViewer(): Promise<void> {
  const rootElement = document.getElementById('root');
  if (!rootElement) throw new Error('index.html has no #root element');
  await FrameRenderer.loadFont();
  createRoot(rootElement).render(<App player={new EpisodePlayer()} gallery={new AssetGallery()} />);
}

if (window.location.hash === '#worker') startWorker();
else void startViewer();
