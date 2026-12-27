# Development

## Setup

Install [Bun](https://bun.sh), then build the app and the `tsmaker` command:

```sh
(cd client && bun install && bun run build)
(cd cli && bun install && bun run build && bun run add-command)
```

Then open the app, which reloads as you edit:

```sh
cd client && bun run dev
```

Restart it after you change dependencies or `electron.vite.config.ts`.

## What's in the repo

| Folder | What it is |
|---|---|
| `client/` | The desktop app, TownStorymaker Studio, and the 3D engine in `client/src/engine/` |
| `cli/` | The `tsmaker` command, which agents use to check, look at and export their work |
| `shared/` | What both use: the project format, the timeline and the word timing |
| `shared/starter/` | The files every new project starts with, including the guides that teach agents how to make a video |
| `landing/` | The website. It has its own [README](landing/README.md) |

## Checks

```sh
(cd client && bun run typecheck)
(cd cli && bun run typecheck && bun run test)
```

The tests cover `cli/` and `shared/`.

## Releasing the app

The app checks `https://updates.townstorymaker.com` when it opens and every four hours. It downloads a new version in the background, then installs it when the app quits or when the user presses **Restart to update**.

`bun run package` in `client/`, on a Mac, builds the Mac and Windows apps into `client/dist/`. The Windows one isn't signed, so Windows warns people before they open it. Releasing also needs access to the project's accounts. Set up once:

1. Add a **Developer ID Application** certificate in Xcode, under Settings > Accounts > Manage Certificates.
2. Run `xcrun notarytool store-credentials townstorymaker` to save the Apple sign-in in the keychain.
3. Sign in to the Cloudflare command-line tool, `cf`.
4. Copy `client/.env.example` to `client/.env.local` and fill it in. Git ignores that file. Keep keys and account details out of the repo.

For each version:

1. Raise `version` in `client/package.json`, and commit.
2. Run `bun run release` in `client/`. It builds, signs, gets Apple's approval, then uploads the updates, and the `.dmg` and `.exe` that the website gives new buyers.

## How it fits together

```
  agent ──> CLI ──┐                 ┌──> app (preview)
                  ├──> project ──> engine
  you ────> app ──┘     folder      └──> export (MP4)
```

- **Project:** a folder of plain files, which the app reloads as the agent edits them. [`agentInstructions.md`](shared/starter/agentInstructions.md) lists the files and commands, and [`episode-format.md`](shared/starter/references/episode-format.md) explains the edit.
- **Engine:** TypeScript and three.js. It owns the clock, lighting, cameras, captions and sound.
- **App:** React Native, through React Native Web, inside Electron.
- **CLI:** asks the app to do the work. If the app is closed, the CLI starts it without a window.
- **Export:** the app draws each frame with the same engine in a hidden window, and Electron's built-in encoder turns the frames into a video.

Two rules hold it together:

1. **A frame depends only on its time.** Any moment can be drawn on its own, so the export matches the preview.
2. **Shots are code.** Helpers cover the common moves, and all of three.js is there when they don't.

## Good to know

- **Agents don't need `add-command`.** Each time the app starts, it puts its own copy of `tsmaker` in `~/.tsmaker/bin`. `add-command` doesn't work on Windows, so use that copy there.
- **New guides only reach new projects.** Existing projects keep the copies they started with.
- **Shot code is sandboxed.** It can't reach your files or the internet. `voice.command` in `episode.json` isn't: it runs on your computer, so read it before you run `tsmaker voice` in someone else's project.
- **Word timing is an estimate.** It comes from the pauses in the audio and the length of each word, not speech recognition.
- **Fish Audio keys stay with Fish.** Its own tool, `fa`, handles signing in. The app never asks for a key or saves one.
- **Colors** come from the [Theme Darker](https://marketplace.visualstudio.com/items?itemName=tal7aouy.theme) theme for VS Code.
