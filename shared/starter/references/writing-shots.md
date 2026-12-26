# How to write a shot

Each shot is one file, `shots/<id>.ts`. This is everything you can use in it. `episode-example.md` shows it all working together.

```ts
// assets/narrator.ts
import { character } from 'townstorymaker';

export const narrator = () => character({ name: 'narrator', shirt: '#e0564f', hair: '#4a2f23', hairStyle: 'messy' });
```

```ts
// shots/except-me.ts
import { chair, defineShot, street } from 'townstorymaker';
import { narrator } from '../assets/narrator';

export default defineShot(({ scene, camera, cue, sound }) => {
  const seat = chair({ at: [0, 0, 0] });
  const me = narrator();
  scene.add(street(), seat, me);

  me.face('neutral').sitOn(seat, { at: cue('except') });
  me.face('smug', { at: cue('me') });
  sound('thud', { at: cue('except') + 0.2, volume: 0.5 });
  camera.frame(me, { size: 'full' }).pushIn(0.2);
});
```

Every shot is built from scratch, so put everything it needs in the scene. Times are seconds from the start of the shot. Positions are `[x, y, z]`: x is right, y is up, z is toward the camera. People are about 1.8 tall and face the camera. Turns are in degrees: 90 faces right, -90 faces left.

`defineShot` gives you:

- `scene`: a three.js scene. `scene.add(...)` what you make.
- `camera`: see below. Without instructions it frames everyone and slowly pushes in.
- `cue(word)`: when that word starts. `cue(word, 'end')` is when it ends. For a repeated word, `cue('no#2')` is the second one. Capitals and punctuation don't matter.
- `duration`: the shot's length.
- `mood(name)`: the light and sky. The default is `day`. Use `indoor` for rooms. For another sky, set `scene.background = new Color('#a9b8c2')`.
- `sound(name, { at, volume })`: a built-in sound, or a file such as `'assets/gasp.mp3'`. It keeps playing into the next shot if it's longer than this one.
- `onFrame((time) => { ... })`: change any three.js object by hand. Work everything out from `time`; frames can be drawn in any order.
- `random()`: use this instead of `Math.random()`, so every render is the same.
- `await loadModel('assets/cake.glb')`: a model made in Blender or downloaded. Make the function `async`.

## People

`character({ name, skin, hair, hairStyle, shirt, sleeves, pants, shoes, hat, hatStyle, glasses, moustache, beard, height, at, turn })`

Colours are strings such as `'#e0564f'`. `hat`, `glasses`, `moustache` and `beard` are colours too. `hairStyle`: short, messy, long, bun, curls, bald. `hatStyle`: cap, beanie, topHat. `height` is 1.8 for an adult and about 1.3 for a child.

For people with painted clothes and sculpted hair, use `style: 'classic'` and import the files, which can be `.png`, `.jpg` and `.obj`: `character({ style: 'classic', skin, shirtImage, pantsImage, wears: [{ shape: hairShape, image: hairImage }] })`. `shirtImage` and `pantsImage` are drawn on the usual 585 x 559 shirt and pants templates. `wears` is for hair, hats and beards: the origin is the neck, and the head is 0.415 tall. Their faces are fixed pictures that never blink; `talk` holds an open mouth. `face` also takes an imported picture, such as `.face(puzzled)`, and `faceImages: { angry: angryFace }` replaces a built-in one. Face pictures are square with a see-through background.

| Method | What it does |
|---|---|
| `pose(name, { at, over })` | Moves into a pose |
| `face(name, { at })` | Changes expression |
| `talk({ start, end })` | Moves the mouth, for dialogue |
| `turnTo(degrees or thing, { at, over })` | Turns the whole body |
| `lookTo(thing, { at, over })` | Turns the head toward a person, a thing or `[x, y, z]`. `lookTo(null)` looks ahead. Heads only turn so far, so faces stay visible; use `turnTo` as well for more |
| `walkTo([x, y, z], { start, end })` | Walks there, facing the way they go |
| `sitOn(chair, { at })` | Sits on a chair, bench or bed |
| `jump({ at, height })` | Hops |
| `reachTo(thing, { at, until, hand })` | Points an arm at something |
| `carry(thing, { at, until, hand, tilt })` | Raises the arm and holds something. `hand`: right, left or both |

Without `at`, it applies from the start. Before and after `carry`, the thing is wherever you placed it. While carried, it keeps its own rotation, or leans by `tilt` degrees if you set it (90 lays it sideways). In one hand, it's held by its origin, so build things with the handle at `[0, 0, 0]`. With both hands, it's held by its middle. To hand something over, end one person's `carry` when the other's starts. `person.head`, `person.leftHand` and `person.rightHand` can be used as targets.

## Camera

`camera.frame(person, thing or [several], { size, angle, height })`. `size`: close, medium, full, wide. `angle` circles around by degrees, and `height` tilts up to look down on them. It follows them if they walk. Groups are framed to fit everyone, so stand people close together: about 0.9 apart.

Then add one move: `.pushIn(0.15)`, `.pullOut(0.2)`, `.pan(0.5)`, `.orbit(20)` or `.still()`. Add `.shake({ at, seconds, amount })` for a jolt.

For anything else: `camera.place([x, y, z], thing or [x, y, z], { fov })`.

## Places and objects

Places are open toward the camera. Run `tsmaker list objects` for everything built in and its options. Every one takes `at` and `turn`. To build something new, put parts together:

```ts
import { box, cylinder } from 'townstorymaker';
import { Group } from 'three';

export function cake() {
  const group = new Group();
  group.name = 'cake';
  group.add(cylinder({ radius: 0.3, height: 0.2, color: '#f7d6e0' }), box({ size: [0.03, 0.15, 0.03], color: '#fff', at: [0, 0.2, 0] }));
  return group;
}
```

You can import from `townstorymaker`, `three` and your own files.

## Shared assets

Every project can use the files in the app's `sharedAssets` folder, which has `faces`, `hair`, `shirts`, `pants` and `accessories` inside. It's `~/Library/Application Support/TownStorymaker Studio/sharedAssets` on a Mac and `%APPDATA%\TownStorymaker Studio\sharedAssets` on Windows. The user can open it with File > Show Shared Assets. Look there first, and import with `import puzzled from 'sharedAssets/faces/puzzled.png'`. Only use files the user has the rights to.

Its `examples` folder has ready-made characters and objects, such as `import { baker } from 'sharedAssets/examples/baker'`. Look there before building your own. Other projects use them too, so to change one, copy it into this project's `assets` folder and change the copy.
