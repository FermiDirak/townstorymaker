# When something goes wrong

Run `tsmaker check` first. It names the shot and often the line.

## Messages

| Message | What to do |
|---|---|
| `tsmaker: command not found` | Use `~/.tsmaker/bin/tsmaker` instead, or `& "$env:USERPROFILE\.tsmaker\bin\tsmaker.cmd"` in PowerShell on Windows. If that's missing too, ask the user to open the app once, which adds it |
| `No episode.json in ...` | Run the command from inside the project folder, or add `--project <folder>` |
| `Nothing covers "..." before this shot` | Some of the script is missing. Add those words to a shot's `says` |
| `Its words "..." aren't next in script.md` | The shots are in the wrong order, or `says` doesn't match the script. Fix `says`, not the script |
| `No shot covers the script from "..." on` | Add shots for the rest of the script |
| `No code yet for ...` | Write `shots/<id>.ts` for each one |
| `Shot "..." doesn't say "..."` | `cue()` needs a word from that shot. The message lists them |
| `Unknown face "..."`, or pose, sound, mood | Use a name from the list in the message |
| `Can't import "..."` | Shots can only use `townstorymaker`, `three` and your own files |
| `mood() can only be used once per shot` | A place in `assets/` may already set it |
| `Can't sit on "..."` | Use `chair`, `bench` or `bed`. Or name an empty `Group` `seat` inside your own furniture, at the height of the seat |
| `There's no song "..." in Your music` | Copy the exact name from `tsmaker music` |
| `There is no voice yet, so timing is estimated` | Run `tsmaker voice` |
| `The script or a recording changed after the voice was made` | Run `tsmaker voice` again |
| `script.md has no story yet` | Save the approved story there first |
| `There are no shots to play yet` | Add shots to `episode.json` before `tsmaker play` |
| `Your sandbox won't let tsmaker reach ...`, `TownStorymaker Studio didn't start`, `operation not permitted`, or `Access is denied` | Your own app may be blocking the command. Ask for permission to run it outside the sandbox. If that isn't it, ask the user to open TownStorymaker Studio, then try again |

## Faces

| Warning | What to do |
|---|---|
| `... is out of the frame` | Use a larger `size`, a smaller `pushIn`, or frame everyone who matters |
| `... is behind the caption` | Lower the camera's target, use a larger `size`, or make the person taller in the frame |
| `... is turned away from the camera` | Turn them back, or change the camera's `angle`. Fine if it's on purpose |
| `... is hidden by ...` | Move that thing, the person or the camera |

## The picture looks wrong

| Problem | What to do |
|---|---|
| Empty or flat | Add things behind the subject. Try `rainy` or `cozy` for a richer look |
| Someone is too small | Use a closer `size`. For a group, stand them closer together |
| The head is cut off at the end | Use a smaller `pushIn` |
| Too dark | Choose a lighter mood, or add a `PointLight` near the camera's side |
| Something carried floats or points the wrong way | Set `tilt`. For one hand, build it with the handle at `[0, 0, 0]` |
| Someone faces the wrong way | 0 faces the camera, 90 faces right, -90 faces left |
| It changes between two looks at the same shot | Something uses `Math.random()` or remembers the last frame. See `extending.md` |

## Voice and timing

| Problem | What to do |
|---|---|
| Captions don't match the voice | Run `tsmaker voice`. If that doesn't help, check that the recording says exactly the words in `says` |
| A new recording isn't used | Check the file name in `episode.json`, then run `tsmaker voice` |
| The voice sounds robotic | It's the computer's built-in voice. See `voice.md` |
| A shot is too short | Give it a `hold`, or join it with the next one |
