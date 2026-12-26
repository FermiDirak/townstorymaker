# Recording the voice

How you record is up to you. The app only needs one audio file for each line, so the user can redo any line without touching the rest.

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

Use Fish Audio's command-line tool, `fa`. Run `fa auth status` to see if the user is signed in, or `fa auth key-info` if they use an API key. If `fa` isn't found, try `~/.local/bin/fa`, or `%USERPROFILE%\.local\bin\fa.exe` on Windows. If it isn't set up, tell the user to open the Voice tab in the app and click the button there, and use the built-in voice for now. Don't ask them to use a terminal. Never ask for their key, print it, or save it in a file.

Every recording costs the user a little credit, so wait until they're happy with the words. Record one line first and let them hear it before you do the rest.

```sh
fa tts --file line.txt --model drama-3 --voice eb4bcc6dbb634e9eaee239c94266935e -o voice/illegal.mp3
```

- **Narrator:** use the voice `eb4bcc6dbb634e9eaee239c94266935e` (https://fish.audio/app/m/eb4bcc6dbb634e9eaee239c94266935e/) unless the user chose another.
- **Characters:** find one with `fa voice list --query "old woman" --language en --json`, and let the user choose. Keep the same voice for a character through the whole video.
- **Acting:** with `drama-3`, put a direction in square brackets before the words, such as `[hushed, frightened] Put that back.` Sounds and pauses work too: `[shaky breath]`, `[short pause]`. For a few words only, use tags such as `<whisper>…</whisper>` or `<emphasis>…</emphasis>`.
- **New takes:** `fa` won't replace a file. Save the new take under a new name, such as `voice/illegal-2.mp3`, and point `episode.json` to it. The old take stays in case the user wants it back.
- **No credit:** `fa` stops with exit code 4. Tell the user they can add some from the Voice tab. Until then, `--model s3-pro-free` costs nothing and is fine for drafts.
- **Levels:** the app makes every line equally loud, so don't adjust the volume yourself.

Write each person's voice ID, and any direction worth reusing, under "Voices" in `direction.md`. Then a line you redo next week still sounds like the same person.

## Letting characters speak

Stories often say who is talking: "Put that back," she whispered. If Grandma has her own voice, "she whispered" is usually better as a direction than as spoken words. That changes the script, so ask the user before you edit `script.md`.
