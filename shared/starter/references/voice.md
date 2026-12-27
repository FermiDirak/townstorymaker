# Recording the voice

The app needs one audio file for each line, so the user can redo any line without touching the rest.

## Which voice to use

Check whether Fish is set up, as described below. Don't ask the user.

- **It is:** record each line with Fish's free model, `s3-pro-free`. It costs $0 and sounds good, so you don't need to ask.
- **It isn't:** run `tsmaker voice` and carry on with the computer's voice. Don't hold up the video. After they've watched it, tell them once that better voices are possible, and run `tsmaker show voice` if they're interested.

## The format

Save recordings in `voice/`, and name each one in `episode.json` next to its words:

```json
{ "id": "illegal", "says": "In this town, umbrellas are illegal.", "voice": "voice/illegal.mp3" }
```

When more than one person speaks in a shot, list the lines instead:

```json
{
  "id": "put-back",
  "lines": [
    { "says": "Put that back.", "voice": "voice/put-back-1.mp3" },
    { "says": "Grandma, whose is this?", "voice": "voice/put-back-2.mp3" }
  ],
  "hold": 0.4
}
```

- A line is one person speaking, and it never runs across two shots. If a sentence is split between shots, let one shot cover all of it, or split it where a speaker would pause.
- `says` holds only the spoken words, and must still match `script.md`. Directions never go in it.
- Then run `tsmaker voice`. It finds when each word is spoken, so the shots and captions follow. Run it again whenever a recording changes.
- Any line without a recording uses the computer's built-in voice. That's fine for a draft.

## Recording with Fish

Use Fish Audio's command-line tool, `fa`. Run `fa auth status` to see if the user is signed in, or `fa auth key-info` if they use an API key. If `fa` isn't found, try `~/.local/bin/fa`, or `& "$env:USERPROFILE\.local\bin\fa.exe"` in PowerShell on Windows. If the user wants to set it up, `tsmaker show voice` takes them to the button that does it. Don't ask them to use a terminal. Never ask for their key, print it, or save it in a file.

Record only words they've approved. Do one line first to check that it works, then the rest. Later, redo only the lines that change.

```sh
fa tts --file line.txt --model s3-pro-free --voice eb4bcc6dbb634e9eaee239c94266935e -o voice/illegal.mp3
```

- **Narrator:** use the voice `eb4bcc6dbb634e9eaee239c94266935e` (https://fish.audio/app/m/eb4bcc6dbb634e9eaee239c94266935e/) unless the user chose another.
- **Characters:** find one with `fa voice list --query "old woman" --language en --json`, and pick one that suits them. The user can swap it after they've heard it. Keep the same voice for a character through the whole video.
- **Acting:** put a direction in square brackets before the words, such as `[hushed, frightened] Put that back.` For a few words only, use tags such as `<whisper>…</whisper>` or `<emphasis>…</emphasis>`.
- **New takes:** `fa` won't replace a file. Save the new take under a new name, such as `voice/illegal-2.mp3`, and point `episode.json` to it. The old take stays in case the user wants it back.
- **If they want it even nicer:** `--model drama-3` acts better, but it costs credit, usually a few cents a video. Only use it if they ask for it, and check with them before you record the whole script again. If `fa` stops with exit code 4, they're out of credit. They can add some at https://fish.audio/app/developers/billing/. Until then, carry on with the free model.
- **If they want to earn money from the video:** Fish's terms only clearly allow that with paid models, so suggest recording it with `drama-3` first.
- **Levels:** the app makes every line equally loud, so don't adjust the volume yourself.

Write each person's voice ID, and any direction worth reusing, under "Voices" in `direction.md`. Then a line you redo next week still sounds like the same person.

## Letting characters speak

Stories often say who is talking: "Put that back," she whispered. If Grandma has her own voice, "she whispered" is usually better as a direction than as spoken words. That changes the script, so ask the user before you edit `script.md`.

## What the narrator sounds like

The popular videos this style comes from share one kind of narrator. Use this to pick a voice, to direct one, or to help the user design their own:

> A teenager with a light, clear voice, telling a friend an unbelievable story. Fast and energetic. Deadpan on ordinary lines, then suddenly dramatic on big moments. Very short pauses between sentences. A clean, close recording with no echo.

- **Pace:** about 190 words a minute, pauses included.
- **Pauses:** about a third of a second between sentences. The app sets the pause between recordings, so you don't need to add silence.
- **Pitch:** it moves a lot between calm and dramatic words. A flat reading is the most common problem.

You can't hear the recordings. When you show the video, say so, and ask the user if any line sounds wrong.
