# Making this video

This folder is a TownStorymaker project: one "In this town" video, a vertical story about a blocky town with one ridiculous rule. You direct it. The user watches it in the TownStorymaker Studio app and tells you what to change.

## Files

- `script.md`: the story. It belongs to the user, so never change its words. If a line doesn't work on screen, tell them.
- `story-guide.md`: how to help with the story. Read it only if the user asks for that. Then you may write `script.md`, once they approve the words.
- `voice-guide.md`: how to record the voices. Read it before you record or change any.
- `direction.md`: your one-page plan for the cast, voices, places, key moments and which song starts where.
- `episode.json`: which shots play, in what order, and over which words.
- `shots/<id>.ts`: exactly what each shot looks like.
- `assets/`: everything shots share: characters, places, objects, models and sounds. One file per thing, named after it. Look here before making something new. Export a function for each thing that works without any options, so the user can see it in the app's Assets tab.
- `voice/`: the recordings, one file for each line.
- `.tsmaker/`: generated. Don't edit it.

## Steps

1. Read `script.md` and write `direction.md`. Stop and ask the user to approve it, unless they told you to just make it.
2. Run `tsmaker open` so the user can watch the video come together.
3. Add the shots to `episode.json`. Run `tsmaker check` to confirm they cover the script.
4. Run `tsmaker voice`, so shots are built to real timing. Lines without a recording use the computer's built-in voice, which is free and fine for a draft. Record the real voices once the user is happy with the words.
5. Make the characters and places first, then one shot at a time. Look at each with `tsmaker look <id>`, open the picture, and fix what's wrong.
6. Look at the whole video on one sheet with `tsmaker look`. Fix what's unclear or repetitive.
7. Run `tsmaker check` and fix every error. Warnings can be deliberate, such as a face hidden until a reveal.

## What good looks like

- Change shots every 1 to 3 seconds, on the word that names the picture. Hold longer only before a twist or on a stunned face.
- Each picture makes its line clear with the sound off: few objects, big shapes, one thing to look at.
- Use close shots for reactions and wide ones for the town. Don't repeat the same framing twice in a row.
- People change pose or face at least once in most shots. Acting is snappy: hit a pose and hold it.
- Keep faces above the captions, which sit about 70% of the way down.
- The same person, place and prop look the same in every shot. That's why they live in `assets/`.
- Let the twist land. Plant its clues without pointing at them.

## episode.json

```json
{
  "version": 1,
  "title": "No Sitting",
  "music": [
    { "song": "Calm Morning.mp3", "from": "town-standing" },
    { "song": "Big Reveal.mp3", "from": "except-me" }
  ],
  "shots": [
    { "id": "town-standing", "says": "In this town, it's illegal to sit down.", "voice": "voice/town-standing.mp3" },
    { "id": "except-me", "says": "Except for me.", "voice": "voice/except-me.mp3", "hold": 0.5 }
  ]
}
```

- `says` quotes the words the shot covers. All together they must match the script, in order, with nothing missing. Leave out the title. A shot can start or end in the middle of a sentence, but each recorded line belongs to one shot, so split sentences only where a speaker would pause.
- `hold` adds seconds of silence after the words. A shot without `says` is silent and needs a `hold`.
- `music` is optional. Say which `song` starts at which shot, with `from`. It plays until the next song starts or the video ends, and the app does the fades: the old song fades out just before the shot, and the new one fades in as it starts. Most of these videos use one or two songs: one from the first shot, and another from the climax.
  - Songs come from the user's own collection, which every project shares. Run `tsmaker music` for the exact file names. If nothing there fits, ask the user to add songs in the app, under Assets > Music. Only use music they have the rights to.
  - Add `"to": "<shot>"` to stop a song early, such as for a silent moment. `volume` is 0.22 unless you set it, which leaves room for the voice.
  - For a background sound such as rain, use a file from this project instead: `{ "file": "assets/rain.wav", "from": "<shot>", "to": "<shot>", "volume": 0.12 }`. It loops from the start of one shot to the end of the other, and can play under a song.
- A shot's `voice` is the recording of its words. Use `lines` when more than one person speaks in a shot. `voice-guide.md` explains both. Leave them out until there are recordings.
- `voice` at the top level is optional, and covers lines without their own recording. `command` can run any text-to-speech tool: it reads the text file `{input}` and writes the audio file `{output}`. Or use the user's own recording with `"voice": { "files": ["assets/voice.mp3"] }`: one file for the whole script, or one per paragraph.

## A shot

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

### People

`character({ name, skin, hair, hairStyle, shirt, sleeves, pants, shoes, hat, hatStyle, glasses, moustache, beard, height, at, turn })`

Colours are strings such as `'#e0564f'`. `hat`, `glasses`, `moustache` and `beard` are colours too. `hairStyle`: short, messy, long, bun, curls, bald. `hatStyle`: cap, beanie, topHat. `height` is 1.8 for an adult and about 1.3 for a child.

For people with painted clothes and sculpted hair, use `style: 'classic'` and import the files, which can be `.png`, `.jpg` and `.obj`: `character({ style: 'classic', skin, shirtImage, pantsImage, wears: [{ shape: hairShape, image: hairImage }] })`. `shirtImage` and `pantsImage` are drawn on the usual 585 x 559 shirt and pants templates. `wears` is for hair, hats and beards: the origin is the neck, and the head is 0.415 tall. Their faces are fixed pictures that never blink; `talk` holds an open mouth. `face` also takes an imported picture, such as `.face(puzzled)`, and `faceImages: { angry: angryFace }` replaces a built-in one. Face pictures are square with a see-through background.

Every project can use the files in the app's `sharedAssets` folder, which has `faces`, `hair`, `shirts`, `pants` and `accessories` inside. It's `~/Library/Application Support/TownStorymaker Studio/sharedAssets` on a Mac and `%APPDATA%\TownStorymaker Studio\sharedAssets` on Windows. The user can open it with File > Show Shared Assets. Look there first, and import with `import puzzled from 'sharedAssets/faces/puzzled.png'`. Only use files the user has the rights to.

Its `examples` folder has ready-made characters and objects, such as `import { baker } from 'sharedAssets/examples/baker'`. Look there before building your own. Other projects use them too, so to change one, copy it into this project's `assets` folder and change the copy.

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

### Camera

`camera.frame(person, thing or [several], { size, angle, height })`. `size`: close, medium, full, wide. `angle` circles around by degrees, and `height` tilts up to look down on them. It follows them if they walk. Groups are framed to fit everyone, so stand people close together: about 0.9 apart.

Then add one move: `.pushIn(0.15)`, `.pullOut(0.2)`, `.pan(0.5)`, `.orbit(20)` or `.still()`. Add `.shake({ at, seconds, amount })` for a jolt.

For anything else: `camera.place([x, y, z], thing or [x, y, z], { fov })`.

### Places and objects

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

## Commands

They work from any folder inside the project.

| Command | Use it to |
|---|---|
| `tsmaker look <id>` | Get a picture of the middle of a shot. Open the file it prints |
| `tsmaker look <id> --at <word>` | See the moment a word is spoken |
| `tsmaker look <id> --strip` | See the start, middle and end, to check movement |
| `tsmaker look` | See every shot on one sheet |
| `tsmaker check` | Find problems, including hidden faces |
| `tsmaker where` | Learn which shot the user is looking at, when they say "this one" |
| `tsmaker go <id>` | Show the user a shot |
| `tsmaker list` | See the names of poses, faces, objects, moods and sounds |
| `tsmaker music` | See the songs you can use |
| `tsmaker voice` | Voice any lines without a recording, and time every word. Run it after you add or change recordings |
| `tsmaker render` | Export the finished video |

Use shot IDs rather than numbers, because numbers change when shots are added.
