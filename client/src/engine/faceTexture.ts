import * as THREE from 'three';
import type { FaceName } from '../../../shared/catalog';

interface FaceShape {
  brow: number;
  browHeight: number;
  eye: number;
  mouth: 'flat' | 'smile' | 'frown' | 'wavy' | 'open' | 'smirk';
  isCrying?: boolean;
}

export const FACES: Record<FaceName, FaceShape> = {
  neutral: {
    brow: 0, browHeight: 0, eye: 1, mouth: 'flat',
  },
  happy: {
    brow: 0, browHeight: 6, eye: 1, mouth: 'smile',
  },
  sad: {
    brow: -12, browHeight: 4, eye: 0.85, mouth: 'frown',
  },
  worried: {
    brow: -10, browHeight: 10, eye: 1.1, mouth: 'wavy',
  },
  angry: {
    brow: 14, browHeight: -8, eye: 0.8, mouth: 'frown',
  },
  shocked: {
    brow: 0, browHeight: 18, eye: 1.4, mouth: 'open',
  },
  smug: {
    brow: 6, browHeight: 2, eye: 0.5, mouth: 'smirk',
  },
  hopeful: {
    brow: -7, browHeight: 12, eye: 1.25, mouth: 'smile',
  },
  sleepy: {
    brow: 0, browHeight: 0, eye: 0, mouth: 'flat',
  },
  crying: {
    brow: -14, browHeight: 6, eye: 0.35, mouth: 'frown', isCrying: true,
  },
};

const SIZE = 256;
const INK = '#26282e';
const cache = new Map<string, THREE.CanvasTexture>();

function drawEye(context: CanvasRenderingContext2D, x: number, openness: number): void {
  const height = Math.max(6, 44 * openness);
  context.beginPath();
  context.roundRect(x - 13, 112 - height / 2, 26, height, Math.min(12, height / 2));
  context.fill();
  if (openness > 0.4) {
    context.fillStyle = '#ffffff';
    context.beginPath();
    context.arc(x + 4, 112 - height * 0.22, 5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = INK;
  }
}

function drawBrow(
  context: CanvasRenderingContext2D, x: number, side: number, shape: FaceShape,
): void {
  const y = 72 - shape.browHeight;
  context.beginPath();
  context.moveTo(x - side * 20, y + shape.brow);
  context.lineTo(x + side * 20, y - shape.brow * 0.4);
  context.stroke();
}

function drawMouth(
  context: CanvasRenderingContext2D, mouth: FaceShape['mouth'], opening: number,
): void {
  context.beginPath();
  if (opening > 0 || mouth === 'open') {
    const height = mouth === 'open' ? 24 : 6 + opening * 16;
    context.ellipse(128, 182, 22, height, 0, 0, Math.PI * 2);
    context.fillStyle = '#6d2530';
    context.fill();
    context.fillStyle = INK;
    return;
  }
  switch (mouth) {
    case 'smile':
      context.arc(128, 160, 34, Math.PI * 0.18, Math.PI * 0.82);
      break;
    case 'frown':
      context.arc(128, 212, 32, Math.PI * 1.2, Math.PI * 1.8);
      break;
    case 'wavy':
      context.moveTo(100, 186);
      context.quadraticCurveTo(114, 172, 128, 184);
      context.quadraticCurveTo(142, 196, 156, 180);
      break;
    case 'smirk':
      context.moveTo(104, 186);
      context.quadraticCurveTo(138, 194, 158, 170);
      break;
    default:
      context.moveTo(106, 184);
      context.lineTo(150, 184);
  }
  context.stroke();
}

export default function faceTexture(
  face: FaceName, isBlinking: boolean, mouthOpening: number,
): THREE.CanvasTexture {
  const key = `${face}/${isBlinking}/${mouthOpening}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const shape = FACES[face];
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext('2d')!;
  context.fillStyle = INK;
  context.strokeStyle = INK;
  context.lineCap = 'round';
  context.lineWidth = 9;
  const openness = isBlinking ? 0 : shape.eye;
  drawEye(context, 78, openness);
  drawEye(context, 178, openness);
  drawBrow(context, 78, -1, shape);
  drawBrow(context, 178, 1, shape);
  drawMouth(context, shape.mouth, mouthOpening);
  if (shape.isCrying) {
    context.fillStyle = '#6ec6ff';
    context.beginPath();
    context.roundRect(68, 126, 18, 66, 9);
    context.roundRect(170, 126, 18, 66, 9);
    context.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  cache.set(key, texture);
  return texture;
}
