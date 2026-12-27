# A complete example

A whole video in nine shots: every file, ready to run. Learn how the parts fit together, then make your own. Don't copy its story.

It shows a shared character and place, faces and sounds on a word, two people speaking, something carried, a door that opens, and a silent ending.

## `script.md`

```md
# Always Knock Twice 🚪

In this town, you always knock twice. It's the law.

One knock means bad news. Nobody remembers why.

Last night, somebody knocked once.

I opened the door. It was the baker, holding my birthday cake.

"Sorry," he said. "I had to use my head."
```

## `direction.md`

```md
# Always Knock Twice: direction

**The twist:** the terrible single knock is only a man with his hands full.

## Cast
- **Narrator:** kid, yellow hoodie, brown hair. Nobody else wears yellow.
- **Baker:** striped shirt and cream apron, dark moustache.

## Places
- **Street:** a sunny day, with the law on a sign.
- **Hallway:** the narrator's home at night. Warm light, one red door.

## Key moments
1. The sign: the rule in one picture.
2. The single knock: everything stops.
3. The door opens on a cake.

## Notes
- The baker is never scary, even before we see him.
```

## `episode.json`

```json
{
  "version": 1,
  "title": "Always Knock Twice",
  "shots": [
    { "id": "knock-twice", "says": "In this town, you always knock twice." },
    { "id": "the-law", "says": "It's the law." },
    { "id": "bad-news", "says": "One knock means bad news." },
    { "id": "nobody-remembers", "says": "Nobody remembers why." },
    { "id": "one-knock", "says": "Last night, somebody knocked once.", "hold": 0.5 },
    { "id": "opened", "says": "I opened the door." },
    { "id": "cake", "says": "It was the baker, holding my birthday cake." },
    { "id": "sorry", "lines": [{ "says": "\"Sorry,\"" }, { "says": "he said." }, { "says": "\"I had to use my head.\"" }], "hold": 0.4 },
    { "id": "party", "hold": 1.8 }
  ]
}
```

There are no recordings yet, so it uses the computer's voice. `voice.md` explains how to add them, and `episode-format.md` how to add music.

## `assets/narrator.ts`

```ts
import { character } from 'townstorymaker';
import hairShape from 'sharedAssets/hair/shortSleek.obj';
import hairImage from 'sharedAssets/hair/shortSleek.png';
import pantsImage from 'sharedAssets/pants/jeans.png';
import shirtImage from 'sharedAssets/shirts/hoodie.png';

type Placement = { at?: [number, number, number]; turn?: number };

export const narrator = (placement: Placement = {}) => character({
  name: 'narrator', skin: '#eab892', height: 1.35,
  shirtImage, pantsImage, wears: [{ shape: hairShape, image: hairImage }], ...placement,
});
```

## `assets/baker.ts`

```ts
import { character } from 'townstorymaker';
import moustacheShape from 'sharedAssets/accessories/moustache.obj';
import moustacheImage from 'sharedAssets/accessories/moustache.png';
import hairShape from 'sharedAssets/hair/sidePart.obj';
import hairImage from 'sharedAssets/hair/sidePartDark.png';
import pantsImage from 'sharedAssets/pants/apronLegs.png';
import shirtImage from 'sharedAssets/shirts/apron.png';

type Placement = { at?: [number, number, number]; turn?: number };

export const baker = (placement: Placement = {}) => character({
  name: 'baker', skin: '#a86f4c',
  shirtImage, pantsImage,
  // `color` tints the picture, which makes this moustache dark.
  wears: [{ shape: hairShape, image: hairImage }, { shape: moustacheShape, image: moustacheImage, color: '#4a2f23' }],
  ...placement,
});
```

## `assets/cake.ts`

```ts
import { ball, box, cylinder } from 'townstorymaker';
import { Group } from 'three';

export function cake() {
  const group = new Group();
  group.name = 'cake';
  group.add(
    cylinder({ radius: 0.3, height: 0.03, color: '#dfe3ea' }),
    cylinder({ radius: 0.24, height: 0.2, color: '#f3a6bd', at: [0, 0.03, 0] }),
    cylinder({ radius: 0.25, height: 0.05, color: '#fff6ee', at: [0, 0.21, 0] }),
  );
  [-0.1, 0, 0.1].forEach((x) => {
    group.add(
      box({ size: [0.025, 0.13, 0.025], color: '#6fa8dc', at: [x, 0.26, 0.05] }),
      ball({ radius: 0.022, color: '#ffb52e', at: [x, 0.385, 0.05] }),
    );
  });
  return group;
}
```

## `assets/hallway.ts`

One place, used by five shots. The door comes back separately, so a shot can open it.

```ts
import { box, door, table } from 'townstorymaker';
import { Group } from 'three';

export function hallway() {
  const group = new Group();
  group.name = 'hallway';
  const wall = { surface: 'wallpaper', color: '#d9b98c', accent: '#c9a273' } as const;
  const entrance = door({ color: '#c0453a', at: [0, 0, -1.5] });
  group.add(
    entrance,
    box({ size: [7, 0.1, 7], surface: 'planks', color: '#a9744a', at: [0, -0.1, 1] }),
    box({ size: [2.9, 3.6, 0.15], ...wall, at: [-2.1, 0, -1.5] }),
    box({ size: [2.9, 3.6, 0.15], ...wall, at: [2.1, 0, -1.5] }),
    box({ size: [1.3, 1.28, 0.15], ...wall, at: [0, 2.32, -1.5] }),
    box({ size: [9, 0.1, 2], color: '#4a4f63', at: [0, -0.1, -3.5] }),
    box({ size: [9, 6, 0.1], color: '#1d2742', at: [0, -0.1, -4.5] }),
    table({ color: '#7d5233', at: [1.9, 0, -0.9] }),
    box({ size: [0.6, 0.75, 0.05], color: '#8a5a3b', at: [-1.7, 1.5, -1.4] }),
    box({ size: [0.46, 0.6, 0.05], color: '#8fc1a9', at: [-1.7, 1.575, -1.38] }),
  );
  return { group, entrance };
}
```

## `shots/knock-twice.ts`

The first look at the town. The sign says the rule, so it works with the sound off.

```ts
import { defineShot, sign, street } from 'townstorymaker';
import { baker } from '../assets/baker';

export default defineShot(({ scene, camera, cue, sound }) => {
  const man = baker({ at: [0.75, 0, 0], turn: -15 });
  const rule = sign({ text: 'KNOCK TWICE', color: '#b5473c', at: [-0.6, 0, -0.1] });
  scene.add(street(), rule, man);
  man.face('neutral').pose('present', { at: cue('always') }).face('happy', { at: cue('always') });
  sound('thud', { at: cue('knock'), volume: 0.4 });
  sound('thud', { at: cue('twice'), volume: 0.4 });
  camera.place([0, 1.5, 9], [-0.1, 1.2, 0]).pushIn(0.1);
});
```

## `shots/the-law.ts`

```ts
import { defineShot, street } from 'townstorymaker';
import { baker } from '../assets/baker';

export default defineShot(({ scene, camera, cue }) => {
  const man = baker();
  scene.add(street(), man);
  man.face('happy').face('angry', { at: cue('law') }).pose('crossArms', { at: cue('law') });
  camera.frame(man, { size: 'medium', height: -8 }).pushIn(0.12);
});
```

## `shots/bad-news.ts`

```ts
import { defineShot, street } from 'townstorymaker';
import { narrator } from '../assets/narrator';

export default defineShot(({ scene, camera, cue, sound }) => {
  const kid = narrator();
  scene.add(street(), kid);
  kid.face('neutral').face('worried', { at: cue('means') }).face('shocked', { at: cue('news') });
  sound('thud', { at: cue('knock'), volume: 0.6 });
  camera.frame(kid, { size: 'close' }).pushIn(0.1);
});
```

## `shots/nobody-remembers.ts`

```ts
import { defineShot, street } from 'townstorymaker';
import { baker } from '../assets/baker';
import { narrator } from '../assets/narrator';

export default defineShot(({ scene, camera, cue }) => {
  const people = [narrator({ at: [-0.45, 0, 0.2] }), baker({ at: [0.45, 0, -0.1] })];
  scene.add(street(), ...people);
  people.forEach((person, index) => {
    const at = cue('why') + index * 0.12;
    person.face('neutral').pose('shrug', { at }).face('worried', { at });
  });
  camera.frame(people, { size: 'medium' }).pullOut(0.1);
});
```

## `shots/one-knock.ts`

`knock` is three knocks, so a single one is a `thud`. The `hold` in `episode.json` gives it a moment of silence.

```ts
import { defineShot } from 'townstorymaker';
import { hallway } from '../assets/hallway';
import { narrator } from '../assets/narrator';

export default defineShot(({ scene, camera, cue, mood, sound }) => {
  mood('cozy');
  const { group, entrance } = hallway();
  const kid = narrator({ at: [-0.75, 0, 0.3], turn: 10 });
  scene.add(group, kid);
  const knock = cue('once', 'end') + 0.1;
  kid.face('sleepy').face('neutral', { at: cue('somebody') });
  kid.face('shocked', { at: knock }).jump({ at: knock, height: 0.12 }).lookTo(entrance, { at: knock + 0.25 });
  sound('thud', { at: knock, volume: 1 });
  camera.frame(kid, { size: 'full', angle: -8 }).pushIn(0.1).shake({ at: knock, seconds: 0.3, amount: 0.03 });
});
```

## `shots/opened.ts`

```ts
import { defineShot } from 'townstorymaker';
import { baker } from '../assets/baker';
import { cake } from '../assets/cake';
import { hallway } from '../assets/hallway';

export default defineShot(({ scene, camera, cue, mood, onFrame, sound }) => {
  mood('cozy');
  const { group, entrance } = hallway();
  const man = baker({ at: [0, 0, -2.3] });
  const present = cake();
  scene.add(group, man, present);
  man.face('worried').pose('hold').carry(present, { hand: 'both' });
  const opens = cue('opened');
  sound('whoosh', { at: opens, volume: 0.4 });
  onFrame((time) => {
    const progress = Math.min(1, Math.max(0, (time - opens) / 0.35));
    entrance.hinge.rotation.y = -1.9 * (1 - (1 - progress) ** 3);
  });
  camera.place([0, 1.35, 5], [0, 1.1, -1.5]).pushIn(0.2);
});
```

## `shots/cake.ts`

```ts
import { defineShot } from 'townstorymaker';
import { baker } from '../assets/baker';
import { cake } from '../assets/cake';
import { hallway } from '../assets/hallway';

export default defineShot(({ scene, camera, cue, mood, sound }) => {
  mood('cozy');
  const { group, entrance } = hallway();
  entrance.hinge.rotation.y = -1.9;
  const man = baker({ at: [0, 0, -0.9] });
  const present = cake();
  scene.add(group, man, present);
  man.pose('hold').carry(present, { hand: 'both' });
  man.face('worried').face('happy', { at: cue('birthday') });
  sound('ding', { at: cue('birthday'), volume: 0.4 });
  camera.frame(man, { size: 'medium' }).pushIn(0.12);
});
```

## `shots/sorry.ts`

`talk` moves his mouth only while he's the one speaking.

```ts
import { defineShot } from 'townstorymaker';
import { baker } from '../assets/baker';
import { cake } from '../assets/cake';
import { hallway } from '../assets/hallway';

export default defineShot(({ scene, camera, cue, mood }) => {
  mood('cozy');
  const { group, entrance } = hallway();
  entrance.hinge.rotation.y = -1.9;
  const man = baker({ at: [0, 0, -0.9] });
  const present = cake();
  scene.add(group, man, present);
  man.pose('hold').carry(present, { hand: 'both' }).face('sad');
  man.talk({ start: cue('Sorry'), end: cue('Sorry', 'end') });
  man.face('hopeful', { at: cue('I') }).talk({ start: cue('I'), end: cue('head', 'end') });
  man.face('smug', { at: cue('head') });
  camera.frame(man, { size: 'close' }).pushIn(0.08);
});
```

## `shots/party.ts`

No words, so nothing here can use `cue`. Its length is its `hold`.

```ts
import { defineShot } from 'townstorymaker';
import { baker } from '../assets/baker';
import { cake } from '../assets/cake';
import { hallway } from '../assets/hallway';
import { narrator } from '../assets/narrator';

export default defineShot(({ scene, camera, mood, sound }) => {
  mood('cozy');
  const { group } = hallway();
  const man = baker({ at: [0.45, 0, -0.2], turn: -10 });
  const kid = narrator({ at: [-0.5, 0, 0], turn: 10 });
  const present = cake();
  scene.add(group, man, kid, present);
  man.pose('hold').carry(present, { hand: 'both' }).face('happy').lookTo(kid, { at: 0.3 });
  kid.face('neutral').lookTo(present, { at: 0.2 });
  kid.face('happy', { at: 0.6 }).pose('handsUp', { at: 0.6 }).jump({ at: 0.6, height: 0.2 });
  sound('pop', { at: 0.6, volume: 0.5 });
  camera.frame([man, kid], { size: 'full' }).pullOut(0.1);
});
```

## For a longer video

A 2-minute story has 60 to 80 shots. To keep it manageable:

- Put each place in one file in `assets/`, with its light and background people. Several shots can use it from different angles.
- When three shots start the same way, move that part into a function in `assets/`, such as `addMarket({ scene, mood, onFrame, random })`.
- Build and check one part of the story at a time, and tell the user how far you've got.
