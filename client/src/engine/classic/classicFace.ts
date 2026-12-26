import * as THREE from 'three';
import type { FaceName } from '../../../../shared/catalog';
import { whenLoaded } from './pictures';

/** Pictures to use instead of the built-in faces. */
export type FaceImages = Partial<Record<FaceName, string>>;

interface Mark {
  path: string;
  fill?: string;
  line?: number;
  color?: string;
}

const SIZE = 512;
const INK = '#0b0908';
const WHITE = '#ffffff';
const TONGUE = '#e8788a';
const TEAR = '#8fd3f7';
const cache = new Map<string, THREE.Texture>();

const oval = (x: number, y: number, width: number, height: number): string => (
  `M${x - width} ${y}a${width} ${height} 0 1 0 ${width * 2} 0a${width} ${height} 0 1 0 ${-width * 2} 0Z`
);
const solid = (path: string, fill = INK): Mark => ({ path, fill });
const line = (path: string, width = 10, color = INK): Mark => ({ path, line: width, color });
const outlined = (path: string, fill = WHITE, width = 11): Mark => ({ path, fill, line: width });

const TALL_EYES = [solid(oval(184, 192, 21, 46)), solid(oval(328, 192, 21, 46))];
const DOT_EYES = [
  solid(oval(196, 186, 13, 15)), solid(oval(318, 182, 13, 15)),
  line('M172 146q22-20 46-8', 9), line('M296 136q24-14 46 6', 9),
];
const SAD_BROWS = [line('M146 136q34-6 60-34', 11), line('M366 136q-34-6-60-34', 11)];
const WORRIED_EYES = [
  outlined(oval(176, 194, 54, 58)), outlined(oval(336, 194, 54, 58)),
  solid(oval(190, 202, 11, 13)), solid(oval(322, 202, 11, 13)),
  line('M118 122q36-4 66-32', 11), line('M394 122q-36-4-66-32', 11),
];
const ANGRY_EYES = [
  solid('M138 170L232 208Q226 246 192 242Q148 236 138 170Z'), solid('M374 170L280 208Q286 246 320 242Q364 236 374 170Z'),
  line('M122 142L238 196', 16), line('M390 142L274 196', 16),
];
const HALF_EYES = [
  solid('M152 184H218Q216 230 185 230Q154 230 152 184Z'), solid('M294 184H360Q358 230 327 230Q296 230 294 184Z'),
  line('M144 184H226', 11), line('M286 184H368', 11),
];
const SHINY_EYES = [
  solid(oval(178, 196, 40, 58)), solid(oval(334, 196, 40, 58)),
  solid(oval(192, 172, 14, 18), WHITE), solid(oval(348, 172, 14, 18), WHITE),
  solid(oval(166, 222, 8, 10), WHITE), solid(oval(322, 222, 8, 10), WHITE),
  line('M136 118q32-28 68-16', 10), line('M376 118q-32-28-68-16', 10),
];
const CRYING_EYES = [
  solid('M150 210h52v176q-26 20-52 0Z', TEAR), solid('M310 210h52v176q-26 20-52 0Z', TEAR),
  line('M134 206q42-42 84 0', 13), line('M294 206q42-42 84 0', 13), ...SAD_BROWS,
];

/** A big laughing mouth: teeth along the top and a tongue at the bottom. */
const LAUGH = [
  solid('M146 262Q256 276 376 244Q384 352 330 404Q284 442 226 420Q152 386 146 262Z'),
  solid('M160 274Q262 288 364 260L362 290Q262 318 166 302Z', WHITE),
  solid('M206 394Q232 350 278 356Q318 362 324 392Q276 432 206 394Z', TONGUE),
];
const TALK = [
  solid('M196 316Q256 328 316 316Q314 392 256 394Q198 392 196 316Z'),
  solid('M205 324Q256 336 307 324L305 340Q256 350 207 340Z', WHITE),
  solid('M224 380Q256 352 288 380Q258 398 224 380Z', TONGUE),
];
const UPSET_TALK = [
  solid('M190 396Q196 318 256 318Q316 318 322 396Q256 372 190 396Z'),
  solid('M226 379Q256 350 286 379Q256 372 226 379Z', TONGUE),
];

const FACES: Record<FaceName, Mark[]> = {
  neutral: [...TALL_EYES, line('M198 330q58 44 116 0', 10)],
  happy: [...DOT_EYES, ...LAUGH],
  sad: [...TALL_EYES, ...SAD_BROWS, line('M204 368q52-50 104 0', 11)],
  worried: [
    ...WORRIED_EYES,
    line('M190 356q16-28 34-4t34 0t34-2t30-6', 11),
    outlined('M424 116q30 48 0 58q-30-10 0-58Z', TEAR, 6),
  ],
  angry: [
    ...ANGRY_EYES, outlined('M180 324H332Q344 354 332 384H180Q168 354 180 324Z', WHITE, 11),
    line('M172 354H340M218 326V382M256 326V382M294 326V382', 7),
  ],
  shocked: [
    outlined('M66 194C64 126 118 104 164 106C214 110 246 146 244 198C240 252 202 280 152 276C100 274 68 246 66 194Z', WHITE, 12),
    outlined('M274 200C272 142 304 108 352 106C404 106 436 144 434 198C432 250 400 282 352 280C304 280 276 250 274 200Z', WHITE, 12),
    solid(oval(172, 192, 15, 10)), solid(oval(346, 196, 13, 10)),
    line('M206 306q-24 22 4 36q34 12 84-2', 12),
    outlined('M224 346Q268 352 332 326Q340 384 306 424Q274 446 252 416Q236 390 224 346Z', INK, 10),
    solid('M264 420Q262 382 296 372Q320 372 318 398Q306 432 282 432Q270 430 264 420Z', TONGUE),
  ],
  smug: [...HALF_EYES, line('M196 344q70 28 124-26', 11), line('M308 306q18 4 22 20', 9)],
  hopeful: [...SHINY_EYES, ...TALK],
  sleepy: [line('M146 196q38 34 76 0', 12), line('M290 196q38 34 76 0', 12), line('M228 344h56', 11)],
  crying: [
    ...CRYING_EYES, solid('M196 400Q190 312 256 310Q322 312 316 400Q296 382 276 396Q256 410 236 396Q216 382 196 400Z'),
    solid('M226 392Q256 350 286 392Q256 410 226 392Z', TONGUE),
  ],
};

/** Someone who talks holds this picture until they stop. The other faces already have an open mouth. */
const TALKING: Partial<Record<FaceName, Mark[]>> = {
  neutral: [...TALL_EYES, ...TALK],
  sad: [...TALL_EYES, ...SAD_BROWS, ...UPSET_TALK],
  worried: [...WORRIED_EYES, ...UPSET_TALK],
  smug: [...HALF_EYES, ...TALK],
  sleepy: [...FACES.sleepy.slice(0, 2), ...TALK],
};

function toTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function emptyCanvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE * 2;
  canvas.height = SIZE * 2;
  const context = canvas.getContext('2d')!;
  context.scale(2, 2);
  return [canvas, context];
}

function drawn(marks: Mark[]): THREE.CanvasTexture {
  const [canvas, context] = emptyCanvas();
  context.lineCap = 'round';
  context.lineJoin = 'round';
  marks.forEach(({
    path, fill, line: width, color = INK,
  }) => {
    const shape = new Path2D(path);
    if (fill) {
      context.fillStyle = fill;
      context.fill(shape);
    }
    if (width) {
      context.strokeStyle = color;
      context.lineWidth = width;
      context.stroke(shape);
    }
  });
  return toTexture(canvas);
}

function pictured(url: string): THREE.CanvasTexture {
  const [canvas, context] = emptyCanvas();
  const texture = toTexture(canvas);
  whenLoaded([url], ([image]) => {
    context.imageSmoothingQuality = 'high';
    const scale = SIZE / Math.max(image.width, image.height);
    const [width, height] = [image.width * scale, image.height * scale];
    context.drawImage(image, (SIZE - width) / 2, (SIZE - height) / 2, width, height);
    texture.needsUpdate = true;
  });
  return texture;
}

export function isPicture(face: string): boolean {
  return face.startsWith('data:');
}

/** One flat, fixed picture per expression, like the faces on classic characters. `face` can also be a picture. */
export default function classicFace(face: string, isTalking: boolean, images: FaceImages): THREE.Texture {
  const url = isPicture(face) ? face : images[face as FaceName];
  const talking = isTalking ? TALKING[face as FaceName] : undefined;
  const key = url && !talking ? url : `${face}/${Boolean(talking)}`;
  const known = cache.get(key);
  if (known) return known;
  const texture = url && !talking ? pictured(url) : drawn(talking ?? FACES[face as FaceName]);
  cache.set(key, texture);
  return texture;
}

export function loadFaces(images: FaceImages): void {
  (Object.keys(images) as FaceName[]).forEach((face) => classicFace(face, false, images));
}
