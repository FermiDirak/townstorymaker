# TownStorymaker

## What is an "In this town" video?

A viral short-form story format for TikTok, Reels and YouTube Shorts, created by [Gneef](https://www.youtube.com/@Gneef). A blocky, Roblox-style character lives in a town with one ridiculous rule.

> In this town, it's illegal to sit down. Except for me.

**The story**

1. **Hook:** "In this town..."
2. **Rule:** something ridiculous that everyone treats as normal.
3. **Exception:** why the narrator is different.
4. **Escalation:** the rule keeps making things worse.
5. **Climax and twist:** we learn what was really going on, and the video ends.

**The style**

- One deadpan first-person narrator, for about 60 to 100 seconds
- Quick cuts, about 3 seconds each, timed to the words
- A camera that's almost always moving
- Big captions, one word at a time
- The same few song loops, switching to a different song at the climax
- Vertical 9:16

## What is TownStorymaker?

An open-source studio that turns a written story into an "In this town" video. You write the script, your own coding agent (such as Claude Code or Codex) directs it, and you watch, ask for changes and export.

It has two parts:

- **A CLI** for the agent to check, look at and render its work.
- **A desktop app**, TownStorymaker Studio, for you to watch the video, jump between shots and export.

Both work on the same project folder, so the app updates as your agent works.

> **Status:** early. The app and the CLI work from source, but there's no download yet. Only tested on a Mac.

## Install

For now, [run it from source](#development). Later, one download will install both, because the CLI comes inside the app.

You bring your own coding agent. There's nothing else to install, not even ffmpeg.

`tsmaker new my-episode` creates a project, with an `AGENTS.md` that teaches your agent how to use the studio.

## Input and output

**You provide:**

- `script.md`: the story in plain prose. The agent never changes your words, but it can help you write them if you ask.
- A voice (optional): your [Fish Audio](https://fish.audio) account, your own recordings, or any other text-to-speech service. Until you set one up, videos use the voice built into your Mac or Windows PC.
- Music you have the rights to use (optional).

**You get:** a 1080 × 1920 MP4 at 30 fps, ready for TikTok, Reels and Shorts.

## How it works

1. You create a project in the app. Its Instructions tab helps you get an AI app, voices and music ready, then gives you messages to copy into one chat with your agent: for ideas, for the script and for the video.
2. Your agent helps you write a story, or starts from yours. You change it together until you're happy.
3. It plans the cast, places and key moments in `direction.md`, records the voices, and builds the shots, checking screenshots as it goes.
4. When the video is ready, it plays in the app by itself. You tell your agent what to change, such as "hold this longer".
5. You export the video, and the app shows you the file.

## A project

```
my-episode/
  AGENTS.md        instructions for your agent
  references/      guides it reads for each part of the work, with a complete example
  script.md        the words (yours)
  direction.md     the plan (agent writes)
  episode.json     the edit: which shots play, in what order
  shots/           one TypeScript file per shot
  assets/          characters, places, objects, models and sounds, one file each
  voice/           recordings, one file for each line
  renders/         finished videos
  .tsmaker/        generated: word timings and cache
```

`episode.json` says **what plays when**. Each shot quotes the part of the script it covers:

```json
{
  "version": 1,
  "title": "No Sitting",
  "music": [
    { "song": "Calm Morning.mp3", "from": "town-standing" },
    { "song": "Big Reveal.mp3", "from": "doctors-note" }
  ],
  "shots": [
    { "id": "town-standing", "says": "In this town, it's illegal to sit down." },
    { "id": "doctors-note", "says": "Except for me.", "hold": 0.5 }
  ]
}
```

A song plays from the start of its shot until the next one starts, and the app crossfades between them. Songs come from the app's Music tab, which every project shares.

`shots/doctors-note.ts` says **exactly what it looks like**:

```ts
import { chair, defineShot, street } from 'townstorymaker';
import { narrator } from '../assets/narrator';

export default defineShot(({ scene, camera, cue }) => {
  const me = narrator();
  const seat = chair();
  scene.add(street(), seat, me);

  me.sitOn(seat, { at: cue('except') }).face('smug', { at: cue('me') });
  camera.frame(me, { size: 'full' }).pushIn(0.15);
});
```

`cue('me')` is the moment that word is spoken, so the timing follows the voice.

### The voice

Your agent records one file for each line, so you can redo a line without touching the rest. Each shot names its recording:

```json
{ "id": "doctors-note", "says": "Except for me.", "voice": "voice/doctors-note.mp3" }
```

The app's Voice tab sets up Fish Audio with one button: it installs Fish's own tool, `fa`, then opens your browser to sign in. Your agent records with that tool. If you'd rather use an API key, set `FISH_API_KEY` in your shell instead. TownStorymaker never asks for your key or saves it.

Lines without a recording use your computer's built-in voice. To use something else for them, add one of these to `episode.json`:

```json
"voice": { "command": "my-tts --text-file {input} --out {output}" }
"voice": { "files": ["assets/voice.mp3"] }
```

The command runs once per paragraph, and again only for paragraphs that change. Recordings can be one file for the whole script, or one per paragraph.

Word timings come from the pauses in the audio and the length of each word, not from speech recognition. They're close, but not exact in long sentences without a pause.

## The app

It opens on a start screen, where you create a project or open one. A project has four tabs:

- **Instructions:** four steps from setup to export, with prompts to copy into your agent.
- **Editor:** watch the video.
- **Assets:** see everything in the project's `assets/` folder. Turn things around, try a character's poses and faces, play sounds, and find out which shots use them.
- **Voice:** connect Fish Audio, and hear the narrator's voice.

The Editor is for watching rather than editing:

- **Video:** the 9:16 preview.
- **Script:** highlights as it plays. Click a word to jump to it.
- **Shots:** a thumbnail for each one. They fill in as the agent builds them.

Press space to play or pause, and the arrow keys to move between shots.

The File menu creates, opens and closes projects, and remembers recent ones.

## The CLI

| Command | What it does |
|---|---|
| `tsmaker new` | Creates a project |
| `tsmaker open` | Opens the project in the app |
| `tsmaker go 12` | Moves the app to shot 12 |
| `tsmaker play` | Plays the video in the app, from the start |
| `tsmaker show voice` | Takes you to a page in the app |
| `tsmaker look 12` | Saves a picture of shot 12 and prints its path |
| `tsmaker look` | Does the same for every shot, on one sheet |
| `tsmaker where` | Says which shot you're looking at |
| `tsmaker list poses` | Lists what's available to use |
| `tsmaker voice` | Voices any lines without a recording, and finds when each word is spoken |
| `tsmaker check` | Finds script mismatches, missing assets and covered faces |
| `tsmaker render` | Exports the video |

Shots can be named by number or ID.

Run `tsmaker` anywhere inside a project: it looks for `episode.json` in the current folder, then in each parent. From somewhere else, add `--project <folder>`.

## Architecture

```
  agent ──> CLI ──┐                 ┌──> app (preview)
                  ├──> project ──> engine
  you ────> app ──┘     folder      └──> render (MP4)
```

- **Engine:** TypeScript and three.js. It owns the clock, lighting, cameras, captions and sound, and comes with a starter town and cast.
- **App:** React Native (through React Native Web) inside Electron.
- **CLI:** a thin client of the app. If the app is closed, the CLI starts it without a window.
- **Render:** the app draws each frame with the same engine in a hidden window, and Electron's built-in encoder turns the frames into a video.

Three rules hold it together:

1. **A frame depends only on its time.** Any moment can be drawn on its own, and the export matches the preview.
2. **Shots are code.** Helpers cover the common moves, and full three.js is there when they don't.
3. **Bring your own models.** Load any `.glb` file from Blender as an object or place.

Shot code runs in a sandboxed window without access to your files or the internet, but `voice.command` runs in your terminal. Read it before running `tsmaker voice` in a project someone sent you.

## Development

With [Bun](https://bun.sh) installed, build both parts:

```sh
(cd client && bun install && bun run build)
(cd cli && bun install && bun run build && bun run add-command)
```

`add-command` adds `tsmaker` to your terminal, next to `bun`. It starts the app by itself when it needs to. The app also puts its own copy in `~/.tsmaker/bin` each time it starts, so agents can use it without this step.

- `client/` is the app and the engine. `bun run dev` opens it and reloads as you edit, staying on the same project and shot. Restart it after changing dependencies or `electron.vite.config.ts`.
- `cli/` is the `tsmaker` command. Run it from source with `bun run tsmaker`.
- `shared/` is what both use: the project format, the timeline and the word timing.

`bun run test` in `cli/` tests the CLI and `shared/`.

The app's colours come from the [Theme Darker](https://marketplace.visualstudio.com/items?itemName=tal7aouy.theme) for VS Code.

## License

[MIT](LICENSE). The videos you make are yours.
