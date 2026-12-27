# How to write a shot

Each shot is one file, `shots/<id>.ts`. This is everything you can use in it. `episode-example.md` shows it all working together.

```ts
// assets/narrator.ts
import { character } from 'townstorymaker';
import hairShape from 'sharedAssets/hair/shortSleek.obj';
import hairImage from 'sharedAssets/hair/shortSleek.png';
import pantsImage from 'sharedAssets/pants/jeans.png';
import shirtImage from 'sharedAssets/shirts/hoodie.png';

export const narrator = () => character({
  name: 'narrator', skin: '#eab892', height: 1.35,
  shirtImage, pantsImage, wears: [{ shape: hairShape, image: hairImage }],
});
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

`character({ name, skin, height, shirtImage, pantsImage, wears, faceImages, at, turn })`

On its own, `character()` is the base character, with bare skin and no hair.

- **`skin`** is a colour, such as `'#eab892'`.
- **`height`** is 1.8 for an adult and about 1.3 for a child.
- **`shirtImage` and `pantsImage`** are pictures on the 585 x 559 clothes templates below. They can be bigger if the shape stays the same.
- **`wears`** is for hair, hats and beards: `[{ shape, image, color }]`. `shape` is an `.obj` whose origin is the neck, for a head 0.415 tall. `color` tints the picture.
- **`faceImages`** replaces built-in faces, such as `{ angry: angryFace }`. `face` also takes a picture directly, such as `.face(puzzled)`. Face pictures are square with a see-through background. Faces never blink, and `talk` holds an open mouth.

Import pictures as `.png`, `.jpg` or `.webp`.

You don't need any files. A picture can also come from a canvas you draw on, with `shirtImage: canvas.toDataURL()`, and you can add hair, hats and glasses built from `three` shapes with `person.head.add(hair)`. Every shot carries its own copy of the files it imports, so keep pictures and models small: under about 200 KB each.

Where each side goes on the clothes templates, as x, y, width, height. Skin shows wherever you leave it see-through. The torso is on both, and the shirt covers the pants. The limbs are arms on the shirt and legs on the pants.

| Side | Torso | Their left limb | Their right limb |
|---|---|---|---|
| Front | 231, 74, 128, 128 | 308, 355, 64, 128 | 217, 355, 64, 128 |
| Back | 427, 74, 128, 128 | 440, 355, 64, 128 | 85, 355, 64, 128 |
| Their left | 361, 74, 64, 128 | 374, 355, 64, 128 | 19, 355, 64, 128 |
| Their right | 165, 74, 64, 128 | 506, 355, 64, 128 | 151, 355, 64, 128 |
| Top | 231, 8, 128, 64 | 308, 289, 64, 64 | 217, 289, 64, 64 |
| Bottom | 231, 204, 128, 64 | 308, 485, 64, 64 | 217, 485, 64, 64 |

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

Every project can use the files in the app's `sharedAssets` folder, which has `faces`, `hair`, `shirts`, `pants` and `accessories` inside. It's `~/Library/Application Support/TownStorymaker Studio/sharedAssets` on a Mac and `%APPDATA%\TownStorymaker Studio\sharedAssets` on Windows. The user can open it with File > Show Shared Assets. See what's there, and import with `import puzzled from 'sharedAssets/faces/puzzled.webp'`. Only use files the user has the rights to.

Its `examples` folder has finished characters and objects to learn from or reuse, such as `import { baker } from 'sharedAssets/examples/baker'`. The small parts they're made from are in `sharedAssets/building/parts`. Other projects use them too, so to change one, copy it into this project's `assets` folder and change the copy.
