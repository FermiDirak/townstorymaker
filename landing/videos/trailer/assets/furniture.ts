import { box, stretchToSize, surface } from 'townstorymaker';
import { CanvasTexture, CircleGeometry, CylinderGeometry, MeshStandardMaterial, PlaneGeometry, PointLight, SRGBColorSpace, TorusGeometry, type Group } from 'three';
import { blob, gather, paint, part, rod, slab } from '../building/parts';

type Point = [number, number, number];
type Placement = { at?: Point; turn?: number };

const WOOD = '#94603c';

/** Grandma's bed, lying left to right: the headboard is on the left. 2.5 long, and the mattress is 0.66 high. */
export function quiltBed({ at, turn }: Placement = {}): Group {
  const wood = paint(WOOD, 0.5);
  return gather('quiltBed', [
    box({ size: [2.4, 0.22, 1.42], surface: 'planks', color: WOOD, at: [0, 0.22, 0] }),
    box({ size: [2.3, 0.24, 1.36], color: '#f6f0e4', round: 0.1, at: [0, 0.4, 0] }),
    box({ size: [1.62, 0.2, 1.5], surface: 'quilt', color: '#7d9cc0', accent: '#f3dcc2', round: 0.09, at: [0.36, 0.49, 0] }),
    box({ size: [1.6, 0.34, 0.07], surface: 'quilt', color: '#7d9cc0', accent: '#f3dcc2', round: 0.03, at: [0.36, 0.26, 0.73] }),
    box({ size: [0.24, 0.1, 1.5], color: '#fbf4e8', round: 0.05, at: [-0.5, 0.62, 0] }),
    blob([0.5, 0.26, 0.66], paint('#fffaf0', 0.95), [-0.88, 0.75, -0.33], [0, 0, -0.35]),
    blob([0.5, 0.26, 0.66], paint('#f3dfe4', 0.95), [-0.88, 0.75, 0.33], [0, 0, -0.35]),
    box({ size: [0.1, 1.1, 1.46], surface: 'planks', color: WOOD, round: 0.045, at: [-1.24, 0.1, 0] }),
    part(new CylinderGeometry(0.5, 0.5, 0.1, 40, 1, false, 0, Math.PI), wood, [-1.24, 1.16, 0], [0, 0, Math.PI / 2]),
    box({ size: [0.1, 0.62, 1.46], surface: 'planks', color: WOOD, round: 0.045, at: [1.22, 0.1, 0] }),
    ...[-1.24, 1.22].flatMap((x) => [-0.7, 0.7].flatMap((z) => [
      part(new CylinderGeometry(0.055, 0.07, x < 0 ? 1.34 : 0.86, 18), wood, [x, x < 0 ? 0.67 : 0.43, z]),
      blob([0.16, 0.16, 0.16], wood, [x, x < 0 ? 1.4 : 0.92, z]),
    ])),
  ], at, turn);
}

/** A little table with a glowing lamp, 1.3 tall. */
export function bedsideLamp({ at, turn }: Placement = {}): Group {
  const brass = paint('#c89a4c', 0.3);
  const shade = new MeshStandardMaterial({ color: '#ffe1a8', emissive: '#ffbf66', emissiveIntensity: 0.75, roughness: 0.9, side: 2 });
  const group = gather('bedsideLamp', [
    box({ size: [0.52, 0.06, 0.46], surface: 'planks', color: WOOD, round: 0.03, at: [0, 0.66, 0] }),
    box({ size: [0.44, 0.24, 0.4], surface: 'planks', color: '#a36c46', at: [0, 0.42, 0] }),
    blob([0.05, 0.05, 0.05], brass, [0, 0.54, 0.215]),
    ...[-1, 1].flatMap((x) => [-1, 1].map((z) => part(new CylinderGeometry(0.028, 0.02, 0.44, 12), paint(WOOD, 0.5), [x * 0.18, 0.22, z * 0.16]))),
    blob([0.2, 0.24, 0.2], paint('#7fa6a0', 0.25), [0, 0.84, 0]),
    part(new CylinderGeometry(0.016, 0.016, 0.18, 10), brass, [0, 0.98, 0]),
    part(new CylinderGeometry(0.12, 0.215, 0.25, 32, 1, true), shade, [0, 1.13, 0]),
  ], at, turn);
  const glow = new PointLight('#ffc384', 1.5, 3.2, 1.7);
  glow.position.set(0, 1.25, 0.45);
  group.add(glow);
  return group;
}

/** An oval braided rug, 3 by 1.9. */
export function braidedRug({ at, turn }: Placement = {}): Group {
  const colors = ['#8c6f86', '#ecd9bd', '#7f9aa8', '#ecd9bd', '#a98399', '#e3c8a8', '#8c6f86'];
  return gather('braidedRug', colors.flatMap((color, index) => {
    const size = 1.5 - index * 0.2;
    const disc = part(new CircleGeometry(size, 64), paint(color, 0.98), [0, 0.012 + index * 0.002, 0], [-Math.PI / 2, 0, 0]);
    const braid = part(new TorusGeometry(size - 0.03, 0.032, 8, 72), paint(color, 0.98), [0, 0.016, 0], [-Math.PI / 2, 0, 0]);
    disc.scale.y = 0.63;
    braid.scale.y = 0.63;
    return [disc, braid];
  }), at, turn);
}

/** A little painting in a frame, 0.6 wide. */
export function picture({ at, turn, kind = 'hills' }: Placement & { kind?: 'hills' | 'boat' } = {}): Group {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 200;
  const context = canvas.getContext('2d')!;
  const fillShape = (color: string, draw: () => void) => {
    context.fillStyle = color;
    context.beginPath();
    draw();
    context.fill();
  };
  fillShape('#cfe0e6', () => context.rect(0, 0, 256, 200));
  fillShape('#f9e3b0', () => context.arc(188, 58, 24, 0, 7));
  if (kind === 'hills') {
    fillShape('#8fb39a', () => context.ellipse(66, 200, 150, 88, 0, 0, 7));
    fillShape('#6f9a82', () => context.ellipse(212, 214, 140, 80, 0, 0, 7));
    fillShape('#f3e7d3', () => context.rect(66, 100, 38, 32));
    fillShape('#a8584f', () => { context.moveTo(58, 102); context.lineTo(85, 78); context.lineTo(112, 102); });
  } else {
    fillShape('#7fa6bf', () => context.rect(0, 118, 256, 82));
    fillShape('#8a5a3f', () => { context.moveTo(74, 122); context.lineTo(178, 122); context.lineTo(158, 148); context.lineTo(94, 148); });
    fillShape('#fff7e8', () => { context.moveTo(126, 34); context.lineTo(126, 114); context.lineTo(174, 114); });
    fillShape('#f1d9b8', () => { context.moveTo(119, 50); context.lineTo(119, 114); context.lineTo(84, 114); });
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return gather('picture', [
    box({ size: [0.62, 0.5, 0.05], color: '#b98a4e', round: 0.02, at: [0, -0.25, 0] }),
    slab([0.52, 0.4, 0.012], paint('#fbf5e8'), [0, 0, 0.024]),
    part(new PlaneGeometry(0.46, 0.34), new MeshStandardMaterial({ map: texture, roughness: 0.8 }), [0, 0, 0.032]),
  ], at, turn);
}

/** A window with curtains and a grey, rainy evening behind it. 1.5 wide. */
export function rainyWindow({ at, turn }: Placement = {}): Group {
  const frame = paint('#f7efe0', 0.55);
  const curtain = paint('#e9c9c4', 0.95);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext('2d')!;
  const sky = context.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, '#6f86a3');
  sky.addColorStop(1, '#a9bccd');
  context.fillStyle = sky;
  context.fillRect(0, 0, 256, 256);
  context.fillStyle = '#7c8aa3';
  [[10, 150, 80], [100, 130, 90], [200, 160, 80]].forEach(([x, y, width]) => {
    context.beginPath();
    context.moveTo(x, 256); context.lineTo(x, y + 30); context.lineTo(x + width / 2, y); context.lineTo(x + width, y + 30); context.lineTo(x + width, 256);
    context.fill();
  });
  context.fillStyle = '#ffd791';
  [[40, 200], [132, 182], [160, 182], [230, 212]].forEach(([x, y]) => context.fillRect(x, y, 13, 18));
  context.strokeStyle = 'rgba(235,244,255,0.5)';
  for (let drop = 0; drop < 70; drop += 1) {
    const [x, y] = [(drop * 73.7) % 256, (drop * 131.3) % 256];
    context.lineWidth = 1 + (drop % 3);
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x - 1, y + 7 + (drop % 5) * 5);
    context.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const glass = new MeshStandardMaterial({ map: texture, emissive: '#ffffff', emissiveMap: texture, emissiveIntensity: 0.5, roughness: 0.2 });
  return gather('rainyWindow', [
    slab([1.34, 1.34, 0.08], frame, [0, 0, 0]),
    part(new PlaneGeometry(1.16, 1.16), glass, [0, 0, 0.045]),
    slab([0.05, 1.16, 0.04], frame, [0, 0, 0.06]),
    slab([1.16, 0.05, 0.04], frame, [0, 0.08, 0.06]),
    box({ size: [1.6, 0.08, 0.24], color: '#f7efe0', round: 0.03, at: [0, -0.76, 0.1] }),
    rod(0.024, 1.9, paint('#c89a4c', 0.3), [0, 0.8, 0.16], [0, 0, Math.PI / 2]),
    ...[-1, 1].flatMap((side) => [
      blob([0.1, 0.1, 0.1], paint('#c89a4c', 0.3), [side * 0.99, 0.8, 0.16]),
      ...[0, 1, 2, 3].map((fold) => rod(0.062, 1.42, curtain, [side * (0.88 - fold * 0.088), 0.02, 0.15 + (fold % 2) * 0.035], [0, 0, side * fold * 0.022])),
      part(new TorusGeometry(0.17, 0.025, 8, 24), paint('#d8a7a2', 0.9), [side * 0.75, -0.24, 0.165], [Math.PI / 2, 0, 0]),
    ]),
  ], at, turn);
}

/** A wall with flowered paper above and painted boards below. Its front is at z = 0. */
export function paperedWall({ width = 8, height = 6, at, turn }: Placement & { width?: number; height?: number } = {}): Group {
  const boards = paint('#ece2cf', 0.7);
  const count = Math.round(width / 0.3);
  return gather('paperedWall', [
    part(stretchToSize(slab([width, height, 0.2], boards, [0, 0, 0]).geometry, 'wallpaper'), surface('wallpaper', { color: '#c4b3bd', accent: '#f1e3dc' }), [0, height / 2, -0.1]),
    slab([width, 0.95, 0.04], boards, [0, 0.475, 0.02]),
    ...Array.from({ length: count }, (_, index) => slab([0.014, 0.76, 0.012], paint('#cbbfab'), [-width / 2 + (index + 0.5) * (width / count), 0.52, 0.043])),
    slab([width, 0.07, 0.09], paint('#f8f0e0', 0.6), [0, 0.96, 0.045]),
    slab([width, 0.15, 0.07], paint('#f8f0e0', 0.6), [0, 0.075, 0.04]),
  ], at, turn);
}

/** A row of coat hooks, 1 wide, with a scarf. */
export function coatHooks({ at, turn }: Placement = {}): Group {
  return gather('coatHooks', [
    box({ size: [1, 0.12, 0.05], surface: 'planks', color: WOOD, round: 0.02, at: [0, 0, 0] }),
    ...[-0.36, -0.12, 0.12, 0.36].map((x) => rod(0.018, 0.08, paint('#c89a4c', 0.3), [x, 0.05, 0.07], [Math.PI / 2 - 0.4, 0, 0])),
    rod(0.06, 0.62, paint('#a88bc9', 0.95), [0.12, -0.3, 0.09]),
    rod(0.055, 0.5, paint('#9679ba', 0.95), [0.2, -0.24, 0.11], [0, 0, 0.06]),
  ], at, turn);
}

