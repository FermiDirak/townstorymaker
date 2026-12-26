export const poses = {
  stand: 'arms at the sides',
  sit: 'seated, legs forward (use sitOn to sit on something)',
  wave: 'right hand up, waving',
  point: 'right arm straight forward',
  handsUp: 'both arms in the air',
  crossArms: 'arms folded',
  shrug: 'arms out to the sides',
  think: 'right hand to the chin',
  hold: 'both arms forward, carrying something',
  facepalm: 'right hand on the face',
  slump: 'head and arms hanging',
  present: 'right arm out, showing something',
};

export const faces = {
  neutral: 'flat mouth',
  happy: 'smile',
  sad: 'frown, raised inner brows',
  worried: 'small wavy mouth, raised brows',
  angry: 'frown, lowered brows',
  shocked: 'wide eyes, open mouth',
  smug: 'half smile, half-closed eyes',
  hopeful: 'small smile, wide eyes',
  sleepy: 'closed eyes',
  crying: 'frown and tears',
};

export const objects = {
  street: 'street({ houses }): grass, road, houses, trees and lamps. People stand around [0, 0, 0]',
  room: 'room({ wall, floor }): 8 wide: three walls, a floor, a window and a rug',
  stage: 'stage({ curtain }): a wooden stage with curtains, for the whole town to watch',
  chair: 'chair({ color }): the seat is 0.55 high, for sitOn',
  bench: 'bench({ color }): has a seat, for sitOn',
  bed: 'bed({ color }): 1.5 wide, 2.4 long, headboard at the back. sitOn sits on its right side, so turn it -90 to face the camera',
  table: 'table({ color }): 1.8 wide, 1 tall',
  door: 'door({ color }): 1.4 wide, 2.4 tall, in a frame. door.hinge.rotation.y opens it',
  house: 'house({ color, roof })',
  tree: 'tree()',
  lamp: 'lamp(): a street lamp',
  phone: 'phone({ color }): small enough to hold',
  paper: 'paper({ text }): 0.5 by 0.6, a sheet to hold, with writing. Keep the text to a few words',
  sign: 'sign({ text, color }): 1.6 wide, 2.4 tall, on a post',
  box: 'box({ size: [x, y, z], color, surface, accent, round }): stands on the ground. surface is optional, such as "brick". round softens the edges, such as 0.1',
  cylinder: 'cylinder({ radius, height, color }): stands on the ground',
  ball: 'ball({ radius, color }): stands on the ground',
};

export const moods = {
  day: 'blue sky, warm sun',
  overcast: 'grey sky, soft light, for rain and gloom',
  sunset: 'orange sky, long shadows',
  night: 'dark blue, moonlight',
  indoor: 'soft and warm, for rooms',
  spotlight: 'dark, with light on the middle',
  rainy: 'grey clouds, soft light, glow and corner shading. Suits style: "toy"',
  rainyNight: 'the same at night: deep blue, lit windows glow',
  cozy: 'warm lamplight for rooms, with corner shading',
};

export const surfaces = {
  cobbles: 'rounded paving stones',
  brick: 'bricks. accent is the mortar',
  plaster: 'a painted wall',
  shingles: 'rounded roof tiles',
  planks: 'wooden boards',
  wallpaper: 'stripes and small flowers. accent is the pattern',
  quilt: 'patchwork cloth',
  grass: 'short grass',
};

const cameras = {
  close: 'a face and chest, for reactions',
  medium: 'most of the body',
  full: 'head to toe',
  wide: 'small in the frame, lots of the set',
  pushIn: 'camera.frame(kid).pushIn(0.15): move closer, the default',
  pullOut: 'camera.frame(kid).pullOut(0.2)',
  pan: 'camera.frame(kid).pan(0.5): slide sideways',
  orbit: 'camera.frame(kid).orbit(20): circle by degrees',
  shake: 'camera.frame(kid).shake({ at, seconds, amount })',
};

export const sounds = {
  knock: 'three knocks on wood',
  pop: 'a small bubble pop',
  whoosh: 'something fast going past',
  ding: 'a bell',
  boing: 'a spring',
  thud: 'something heavy landing',
  click: 'a switch',
  buzz: 'a phone vibrating',
};

const catalog = {
  poses, faces, objects, moods, surfaces, cameras, sounds,
};

export type PoseName = keyof typeof poses;
export type FaceName = keyof typeof faces;
export type MoodName = keyof typeof moods;
export type SurfaceName = keyof typeof surfaces;
export type SoundName = keyof typeof sounds;

export default catalog;
