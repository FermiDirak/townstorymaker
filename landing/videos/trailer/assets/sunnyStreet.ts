import { CanvasTexture, Fog, SRGBColorSpace, type Group, type Scene } from 'three';
import { town } from './town';

type Options = { scene: Scene; mood: (name: 'day') => void };

function sky(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const context = canvas.getContext('2d')!;
  const fade = context.createLinearGradient(0, 0, 0, 1024);
  fade.addColorStop(0, '#5aaee8');
  fade.addColorStop(0.6, '#c4e6f7');
  context.fillStyle = fade;
  context.fillRect(0, 0, 1024, 1024);
  context.fillStyle = 'rgba(255,255,255,0.5)';
  context.filter = 'blur(12px)';
  [[170, 130, 1], [560, 70, 0.8], [880, 190, 1.1]].forEach(([x, y, size]) => {
    [[0, 0, 120, 34], [-50, -22, 56, 36], [30, -34, 66, 44]].forEach(([left, up, width, height]) => {
      context.beginPath();
      context.ellipse(x + left * size, y + up * size, width * size, height * size, 0, 0, 7);
      context.fill();
    });
  });
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Blue sky and the finish that suits classic people. */
export function sunny({ scene, mood }: Options): void {
  mood('day');
  scene.background = sky();
  scene.fog = new Fog('#c4e6f7', 16, 60);
  scene.userData.finish = {
    exposure: 1,
    glow: { strength: 0.06, radius: 0.45, threshold: 1 },
    shading: { radius: 0.32, strength: 1 },
    saturation: 1.1,
    contrast: 1.05,
    tint: [1, 1, 1],
  };
}

/** The street on a dry, sunny day. It sets the shot's mood too. */
export function addSunnyStreet(options: Options): Group {
  sunny(options);
  const place = town({ isWet: false });
  options.scene.add(place);
  return place;
}
