import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Point } from '../shapes';
import { whenLoaded } from './pictures';

type Region = [x: number, y: number, width: number, height: number];
export type BodyPart = 'torso' | 'leftLimb' | 'rightLimb';

/** Clothes are drawn on the usual 585 x 559 shirt and pants template, which folds up around the body. */
const TEMPLATE = { width: 585, height: 559 };
const DETAIL = 2;
const LIMBS_TOP = 284;
const EDGE = 0.6;
const BEVEL = 0.014;

/** In the order three.js keeps the sides of a box: left, right, top, bottom, front, back. */
const REGIONS: Record<BodyPart, Region[]> = {
  torso: [
    [361, 74, 64, 128], [165, 74, 64, 128], [231, 8, 128, 64], [231, 204, 128, 64], [231, 74, 128, 128], [427, 74, 128, 128],
  ],
  leftLimb: [
    [374, 355, 64, 128], [506, 355, 64, 128], [308, 289, 64, 64], [308, 485, 64, 64], [308, 355, 64, 128], [440, 355, 64, 128],
  ],
  rightLimb: [
    [19, 355, 64, 128], [151, 355, 64, 128], [217, 289, 64, 64], [217, 485, 64, 64], [217, 355, 64, 128], [85, 355, 64, 128],
  ],
};

/** Where a point on each side lands across and up its region, from -0.5 to 0.5. */
const UNFOLD: ((x: number, y: number, z: number) => [number, number])[] = [
  (_x, y, z) => [-z, y], (_x, y, z) => [z, y], (x, _y, z) => [x, -z], (x, _y, z) => [x, z], (x, y) => [x, y], (x, y) => [-x, y],
];

export function clothedBox(size: Point, part: BodyPart, material: THREE.Material, position: Point): THREE.Mesh {
  const geometry = new RoundedBoxGeometry(...size, 2, BEVEL);
  const { position: points, uv } = geometry.attributes;
  const perSide = points.count / 6;
  for (let index = 0; index < points.count; index += 1) {
    const side = Math.floor(index / perSide);
    const [across, up] = UNFOLD[side](
      points.getX(index) / size[0], points.getY(index) / size[1], points.getZ(index) / size[2],
    );
    const [x, y, width, height] = REGIONS[part][side];
    uv.setXY(
      index,
      (x + EDGE + (across + 0.5) * (width - EDGE * 2)) / TEMPLATE.width,
      1 - (y + EDGE + (0.5 - up) * (height - EDGE * 2)) / TEMPLATE.height,
    );
  }
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function paint(skin: string, urls: string[], draw: (context: CanvasRenderingContext2D, images: HTMLImageElement[]) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = TEMPLATE.width * DETAIL;
  canvas.height = TEMPLATE.height * DETAIL;
  const context = canvas.getContext('2d')!;
  context.fillStyle = skin;
  context.fillRect(0, 0, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  whenLoaded(urls, (images) => {
    context.imageSmoothingQuality = 'high';
    draw(context, images);
    texture.needsUpdate = true;
  });
  return new THREE.MeshStandardMaterial({ map: texture, roughness: 0.85 });
}

/** The torso and arms wear the shirt, over any waistband drawn on the pants. */
export function upperClothes(skin: string, shirt?: string, pants?: string): THREE.MeshStandardMaterial {
  return paint(skin, [pants, shirt].filter((url) => url !== undefined), (context, images) => {
    const { width, height } = context.canvas;
    images.forEach((image, index) => {
      context.save();
      if (pants && index === 0) {
        context.beginPath();
        context.rect(0, 0, width, LIMBS_TOP * DETAIL);
        context.clip();
      }
      context.drawImage(image, 0, 0, width, height);
      context.restore();
    });
  });
}

export function lowerClothes(skin: string, pants?: string): THREE.MeshStandardMaterial {
  return paint(skin, pants ? [pants] : [], (context, images) => {
    images.forEach((image) => context.drawImage(image, 0, 0, context.canvas.width, context.canvas.height));
  });
}
