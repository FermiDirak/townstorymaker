# Reviewing the video

Do part 1 before you build most of the shots, and the rest before you show the user the video. The first time they see it should be a good moment, so don't show them something half finished. Judge what you see in the pictures, not what you meant to make.

## 1. Characters and places

Look at one shot with each of the main characters.

- Can you tell everyone apart from their outline and colour alone?
- Does the main character stand out from everyone else, and from the places they appear in?
- Does everyone still look right at night, or in warm light?
- Do the places look lived in, or like a figure on an empty floor?

## 2. The whole video on one sheet

Run `tsmaker look` and open the picture. For each shot, ask:

- **Clear:** can you tell what's happening with the sound off?
- **Framed:** is there one thing to look at, with faces above the captions?
- **Full:** is there something behind the subject?
- **Different:** does it look different from the shots before and after it? Is there a mix of close, medium and wide?
- **Lit:** can you see the faces, and does the light suit the moment?
- **Right:** does everything look the same as in earlier shots, such as clothes, hair and what people carry?

## 3. Movement

A sheet only shows one moment from each shot. Run `tsmaker look <id> --strip` for every shot where someone walks, carries, sits, or where something opens or falls. Check that:

- the head stays in the frame until the end of a push-in
- faces and poses change on the right word (`--at <word>` shows that moment)
- nothing passes through anything else
- hands really hold what they're carrying

## 4. The story

- Is the rule clear in the first three seconds?
- Can you spot each clue, without the picture pointing at it?
- Does the twist get a longer, simpler shot?
- Does the last joke get a moment of silence after it?

## 5. Finish

1. Fix the five weakest shots, then look at them again.
2. Run `tsmaker check`. Fix every error, and read every warning.
3. Run `tsmaker play`, so the video opens and plays in the app.
4. Tell the user it's ready, in a few plain sentences. Mention anything you know isn't right. You can't hear the voices, music or sounds, so ask them to watch with the sound on.
5. Ask what they'd like to change, and give two or three examples of what they could ask for.

If you can start a second agent, ask it to review the sheet with the list above, without telling it what to expect. Fresh eyes find more.

## When they ask for a change

They'll use words like "boring" or "weird", not camera terms. Run `tsmaker where` first to see the shot they paused on, look at it, and work out what they mean. Make your best guess and show them, instead of asking what they'd like.

| They say | It's usually | Try |
|---|---|---|
| It's boring, or empty | Nothing moves, or nothing is behind the subject | Fill the background, add something to look at, and change the `size` or `angle` so it differs from the shots around it |
| They look stiff | One pose and face for the whole shot | Change the face or pose on the word that matters, use bigger poses, and add a hop, a turn or a look |
| It drags, or it's too slow | One shot covers too many words | Split it at a pause, and give each part its own picture. Shorten any `hold` |
| It goes by too fast | The picture changes before you can read it | Join two shots, add a short `hold`, or simplify the picture |
| The twist is flat | It looks like every other shot | Add a `hold` to the shot before, use one big simple picture, and start the second song there |
| The voice sounds weird | You can't hear it, so believe them | Record only that line again under a new name, with a clearer direction. If it's the computer's voice, say that a better one needs Fish. See `voice.md` |
| Something's off, but I don't know what | | Do parts 2 to 4 above, and fix the five weakest shots |

- **Change only what they asked about.** If other shots have the same problem, fix those too, and say so.
- **Keep the words** unless they asked to change them. Splitting or joining shots changes `says`, but never the script. A recording belongs to one shot, so record the line again if you split it in the middle.
- **Look before you show it.** Then run `tsmaker check`, and `tsmaker go <id>` to take them to it. Use `tsmaker play` if you changed several shots.
- **End with one short sentence** on what's different, and ask what's next. If they seem happy, suggest exporting.

## Remember what they said

When the user corrects something that applies to the whole video, such as "less crying" or "the Mayor is never angry", write it under "Notes" in `direction.md`. Read those notes before you make or change a shot.
