import type { StudioBridge } from '../../bridge/bridge';

declare global {
  interface Window { studio: StudioBridge }
}

const studioBridge = window.studio;

export default studioBridge;
