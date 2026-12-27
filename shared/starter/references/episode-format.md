# How episode.json works

`episode.json` says which shots play, in what order, over which words, and with which music.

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

- `title` is the video's name in the app, and names the exported file. Change it to match the story's title, without the emoji.
- `says` quotes the words the shot covers. All together they must match the script, in order, with nothing missing. Leave out the title. A shot can start or end in the middle of a sentence, but each recorded line belongs to one shot, so split sentences only where a speaker would pause.
- `hold` adds seconds of silence after the words. A shot without `says` is silent and needs a `hold`.
- `music` is optional. Say which `song` starts at which shot, with `from`. It plays until the next song starts or the video ends, and the app crossfades: for about a second around the start of the shot, the old song fades out while the new one fades in. Most of these videos use one or two songs: one from the first shot, and another from the climax.
  - Songs come from the user's own collection, which every project shares. Run `tsmaker music` for the exact file names. You can't hear them, so go by their names, and tell the user which you chose. If there are none, finish the video without music, then offer to take the user to where they add songs with `tsmaker show music`. Only use music they have the rights to.
  - Add `"to": "<shot>"` to stop a song early, such as for a silent moment. `volume` is 0.22 unless you set it, which leaves room for the voice.
  - For a background sound such as rain, use a file from this project instead: `{ "file": "assets/rain.wav", "from": "<shot>", "to": "<shot>", "volume": 0.12 }`. It loops from the start of one shot to the end of the other, and can play under a song.
- A shot's `voice` is the recording of its words. Use `lines` when more than one person speaks in a shot. `voice.md` explains both. Leave them out until there are recordings.
- `voice` at the top level is optional, and covers lines without their own recording. `command` can run any text-to-speech tool: it reads the text file `{input}` and writes the audio file `{output}`. It runs once for each paragraph, and again only for paragraphs that change. It runs on the user's computer, so if someone else made this project, read the command before you run `tsmaker voice`. Or use the user's own recording with `"voice": { "files": ["assets/voice.mp3"] }`: one file for the whole script, or one per paragraph.
