import * as THREE from 'three';
import type { SurfaceName } from '../../../shared/catalog';
import named from './named';
import seamlessNoise from './seamlessNoise';
import seededRandom from './seededRandom';

export interface SurfaceOptions {
  color?: string;
  accent?: string;
  roughness?: number;
}

interface Brush {
  paint: CanvasRenderingContext2D;
  relief: CanvasRenderingContext2D;
  random: () => number;
  color: string;
  accent: string;
  shade(base: string, amount: number): string;
}

interface Surface {
  /** How many units wide one repeat of the pattern is. */
  tile: number;
  color: string;
  accent: string;
  bump: number;
  roughness: number;
  grain: number;
  draw(brush: Brush): void;
}

interface SurfaceTextures {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const SIZE = 512;
const cache = new Map<string, SurfaceTextures>();

function shade(base: string, amount: number): string {
  const color = new THREE.Color(base);
  const target = new THREE.Color(amount < 0 ? '#1c1526' : '#fff6e0');
  return `#${color.lerp(target, Math.abs(amount)).getHexString()}`;
}

/** A rounded stone, tile or plank that wraps around the edges of the canvas. */
function piece(
  { paint, relief }: Brush, [x, y, width, height]: number[], corner: number, color: string,
): void {
  [0, -SIZE].forEach((offsetX) => [0, -SIZE].forEach((offsetY) => {
    const left = x + offsetX;
    const top = y + offsetY;
    if (left + width < 0 || top + height < 0) return;
    const light = paint.createLinearGradient(0, top, 0, top + height);
    light.addColorStop(0, shade(color, 0.1));
    light.addColorStop(0.35, color);
    light.addColorStop(1, shade(color, -0.12));
    paint.fillStyle = light;
    paint.beginPath();
    paint.roundRect(left, top, width, height, corner);
    paint.fill();
    [0, 3, 6].forEach((inset, step) => {
      relief.fillStyle = ['#8a8a8a', '#c4c4c4', '#ececec'][step];
      relief.beginPath();
      relief.roundRect(left + inset, top + inset, width - inset * 2, height - inset * 2, Math.max(1, corner - inset));
      relief.fill();
    });
  }));
}

function rows(
  brush: Brush, count: number, [narrow, wide]: [number, number], gap: number, corner: number, variety: number,
): void {
  const { random, color } = brush;
  const height = SIZE / count;
  for (let row = 0; row < count; row += 1) {
    const start = random() * height;
    let x = start;
    while (x < SIZE + start - 1) {
      const remaining = SIZE + start - x;
      let width = height * (narrow + random() * (wide - narrow));
      if (remaining - width < height * narrow) width = remaining;
      const tone = brush.shade(color, (random() - 0.55) * variety);
      piece(brush, [x + gap / 2, row * height + gap / 2, width - gap, height - gap], corner, tone);
      x += width;
    }
  }
}

function fill({ paint, relief }: Brush, color: string, height = '#808080'): void {
  paint.fillStyle = color;
  paint.fillRect(0, 0, SIZE, SIZE);
  relief.fillStyle = height;
  relief.fillRect(0, 0, SIZE, SIZE);
}

const SURFACES: Record<SurfaceName, Surface> = {
  cobbles: {
    tile: 2.2,
    color: '#8d8f9b',
    accent: '#4d4f5c',
    bump: 2.2,
    roughness: 0.5,
    grain: 0.1,
    draw: (brush) => {
      fill(brush, brush.accent, '#202020');
      rows(brush, 11, [1, 1.75], 6, 14, 0.42);
    },
  },
  brick: {
    tile: 1.7,
    color: '#a9584a',
    accent: '#cbb7a4',
    bump: 1.6,
    roughness: 0.88,
    grain: 0.14,
    draw: (brush) => {
      fill(brush, brush.accent, '#404040');
      const height = SIZE / 12;
      const width = SIZE / 5;
      for (let row = 0; row < 12; row += 1) {
        for (let column = 0; column < 5; column += 1) {
          const tone = brush.shade(brush.color, (brush.random() - 0.5) * 0.36);
          const x = (column + (row % 2) / 2) * width;
          piece(brush, [x + 3, row * height + 3, width - 6, height - 6], 5, tone);
        }
      }
    },
  },
  plaster: {
    tile: 3,
    color: '#ead9b8',
    accent: '#c9b48e',
    bump: 0.7,
    roughness: 0.92,
    grain: 0.22,
    draw: (brush) => fill(brush, brush.color),
  },
  shingles: {
    tile: 1.6,
    color: '#5d6f86',
    accent: '#2f3645',
    bump: 2.4,
    roughness: 0.6,
    grain: 0.1,
    draw: (brush) => {
      fill(brush, brush.accent, '#202020');
      const height = SIZE / 8;
      const width = SIZE / 8;
      for (let row = 0; row < 8; row += 1) {
        for (let column = 0; column < 8; column += 1) {
          const tone = brush.shade(brush.color, (brush.random() - 0.5) * 0.4);
          const x = (column + (row % 2) / 2) * width;
          piece(brush, [x + 2, row * height - 10, width - 4, height + 6], 22, tone);
        }
      }
    },
  },
  planks: {
    tile: 2.4,
    color: '#a87345',
    accent: '#5b3822',
    bump: 1,
    roughness: 0.62,
    grain: 0.12,
    draw: (brush) => {
      fill(brush, brush.accent, '#303030');
      rows(brush, 7, [4, 7], 4, 5, 0.3);
      const { paint, random } = brush;
      paint.strokeStyle = brush.accent;
      paint.lineWidth = 1.6;
      for (let line = 0; line < 130; line += 1) {
        const x = random() * SIZE;
        const y = random() * SIZE;
        paint.globalAlpha = 0.1 + random() * 0.18;
        paint.beginPath();
        paint.moveTo(x, y);
        paint.bezierCurveTo(x + 40, y + random() * 5, x + 80, y - random() * 5, x + 80 + random() * 90, y);
        paint.stroke();
      }
      paint.globalAlpha = 1;
    },
  },
  wallpaper: {
    tile: 1.5,
    color: '#d9b98f',
    accent: '#f3e2c2',
    bump: 0.15,
    roughness: 0.95,
    grain: 0.05,
    draw: (brush) => {
      fill(brush, brush.color);
      const { paint } = brush;
      const step = SIZE / 4;
      paint.fillStyle = brush.accent;
      for (let stripe = 0; stripe < 4; stripe += 1) {
        paint.globalAlpha = 0.24;
        paint.fillRect(stripe * step, 0, step / 2, SIZE);
        paint.globalAlpha = 0.75;
        for (let flower = 0; flower < 4; flower += 1) {
          const x = (stripe + 0.75) * step;
          const y = (flower + (stripe % 2) / 2 + 0.25) * step;
          for (let petal = 0; petal < 5; petal += 1) {
            const angle = (petal / 5) * Math.PI * 2;
            paint.beginPath();
            paint.ellipse(x + Math.cos(angle) * 11, y + Math.sin(angle) * 11, 9, 6, angle, 0, Math.PI * 2);
            paint.fill();
          }
          paint.beginPath();
          paint.ellipse(x + 14, y + 34, 5, 13, -0.7, 0, Math.PI * 2);
          paint.fill();
        }
      }
      paint.globalAlpha = 1;
    },
  },
  quilt: {
    tile: 1.2,
    color: '#7d9cc0',
    accent: '#f0dcc0',
    bump: 2,
    roughness: 0.95,
    grain: 0.08,
    draw: (brush) => {
      fill(brush, shade(brush.color, -0.3), '#404040');
      const step = SIZE / 4;
      const colors = [brush.color, brush.accent, shade(brush.color, -0.22), shade(brush.color, 0.35)];
      for (let row = 0; row < 4; row += 1) {
        for (let column = 0; column < 4; column += 1) {
          const color = colors[(row * 3 + column * (row % 2 === 0 ? 1 : 3)) % 4];
          piece(brush, [column * step + 2, row * step + 2, step - 4, step - 4], 16, color);
        }
      }
    },
  },
  grass: {
    tile: 2.4,
    color: '#64935a',
    accent: '#3f6b46',
    bump: 1.6,
    roughness: 0.95,
    grain: 0.3,
    draw: (brush) => {
      fill(brush, brush.color);
      const { paint, relief, random } = brush;
      paint.lineWidth = 2.4;
      relief.lineWidth = 2.4;
      for (let blade = 0; blade < 1500; blade += 1) {
        const x = random() * SIZE;
        const y = random() * SIZE;
        const lean = (random() - 0.5) * 10;
        paint.strokeStyle = random() < 0.5 ? brush.accent : shade(brush.color, 0.22);
        paint.globalAlpha = 0.5;
        relief.strokeStyle = random() < 0.5 ? '#404040' : '#e0e0e0';
        [paint, relief].forEach((context) => {
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(x + lean, y - 8 - random() * 9);
          context.stroke();
        });
      }
      paint.globalAlpha = 1;
    },
  },
};

function addGrain({ paint, relief }: Brush, seed: string, amount: number): void {
  const broad = seamlessNoise(SIZE, `${seed}/broad`, 3, 4);
  const fine = seamlessNoise(SIZE, `${seed}/fine`, 64, 2);
  [paint, relief].forEach((context) => {
    const image = context.getImageData(0, 0, SIZE, SIZE);
    for (let index = 0; index < SIZE * SIZE; index += 1) {
      const factor = 1 + ((broad[index] - 0.5) * 1.5 + (fine[index] - 0.5) * 0.7) * amount;
      for (let channel = 0; channel < 3; channel += 1) image.data[index * 4 + channel] *= factor;
    }
    context.putImageData(image, 0, 0);
  });
}

function toTexture(canvas: HTMLCanvasElement, isColor: boolean): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  if (isColor) texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function texturesFor(name: SurfaceName, color: string, accent: string): SurfaceTextures {
  const key = `${name}/${color}/${accent}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const [paint, relief] = [0, 1].map(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    return canvas.getContext('2d', { willReadFrequently: true })!;
  });
  const brush = {
    paint, relief, color, accent, shade, random: seededRandom(name),
  };
  SURFACES[name].draw(brush);
  addGrain(brush, name, SURFACES[name].grain);
  const textures = { map: toTexture(paint.canvas, true), bumpMap: toTexture(relief.canvas, false) };
  cache.set(key, textures);
  return textures;
}

/** A textured material. One repeat covers one unit of UV, so scale UVs with `stretchToSize`. */
export function surface(name: SurfaceName, options: SurfaceOptions = {}): THREE.MeshStandardMaterial {
  const { bump, ...defaults } = named('surface', SURFACES, name);
  const { color = defaults.color, accent = defaults.accent, roughness = defaults.roughness } = options;
  return new THREE.MeshStandardMaterial({
    ...texturesFor(name, color, accent), bumpScale: bump, roughness, metalness: 0,
  });
}

/** Repeats the pattern by real size on a box, so bricks are as big on a long wall as on a short one. */
export function stretchToSize(geometry: THREE.BufferGeometry, name: SurfaceName): THREE.BufferGeometry {
  const { tile } = named('surface', SURFACES, name);
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const uv = geometry.getAttribute('uv');
  for (let index = 0; index < uv.count; index += 1) {
    const [x, y, z] = [position.getX(index), position.getY(index), position.getZ(index)];
    const [nx, ny, nz] = [normal.getX(index), normal.getY(index), normal.getZ(index)].map(Math.abs);
    if (ny > nx && ny > nz) uv.setXY(index, x / tile, -z / tile);
    else if (nx > nz) uv.setXY(index, z / tile, y / tile);
    else uv.setXY(index, x / tile, y / tile);
  }
  return geometry;
}
