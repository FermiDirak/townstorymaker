# Catalogue: what to use when

What's built in, and what each thing is good for. `tsmaker list objects` shows every option, and `writing-shots.md` explains the code.

## Look here first

1. This project's `assets/` folder, so people and places stay the same in every shot.
2. The user's shared assets, if they have any: ready-made characters, objects, faces, hair and clothes. `writing-shots.md` says where they are.
3. The built-in things below.
4. Something new. See `extending.md`.

## Characters

Two styles. Pick one for the whole video.

| Style | Looks like | Needs |
|---|---|---|
| `block` (the default) | Plain cubes with drawn faces that blink | Only colours |
| `classic` | Rounder heads, painted clothes, sculpted hair | Picture and shape files, usually from the shared assets |

Tell people apart by colour and outline: hair, hats, glasses, height. Give the main character a colour nobody else wears, and look at them in both day and night light.

## Faces

Faces change instantly. Put each change on the word that causes it.

| Name | Use it for |
|---|---|
| `neutral` | Telling the story, and flat jokes |
| `happy` | Delight, and townsfolk who love the rule |
| `sad` | Loss, and being left out |
| `worried` | Something isn't right |
| `angry` | Stating the rule, or telling someone off |
| `shocked` | Reveals and bad news |
| `smug` | Knowing something others don't |
| `hopeful` | A plan, or a second chance |
| `sleepy` | Bedtime, and boredom |
| `crying` | The saddest or happiest moment. Once in a video |

## Poses

| Name | Use it for |
|---|---|
| `stand` | Going back to rest |
| `sit` | Used by `sitOn`, so you rarely need it yourself |
| `wave` | Hello and goodbye |
| `point` | Accusing, or showing the way |
| `handsUp` | Joy or panic. The face decides which |
| `crossArms` | Authority, and refusing |
| `shrug` | "Nobody knows why" |
| `think` | Working something out |
| `hold` | Goes with `carry` and both hands |
| `facepalm` | Regret |
| `slump` | Defeat, or being soaked |
| `present` | Showing something off |

People can also walk, jump, turn, look, reach, sit and carry things. For a crowd, make 5 to 12 people in two or three rows, and give each one a slightly different start time.

## Places

| Name | Good for |
|---|---|
| `street` | Town life, the rule, crowds |
| `room` | Home, school, shops. Change the wall and floor colours, and add furniture |
| `stage` | Announcements, contests, the whole town watching |

Turn these into your own places by adding things in a file in `assets/`. A bare `street` or `room` looks empty.

## Objects

- **To sit on:** `chair`, `bench`, `bed`.
- **For places:** `table`, `door`, `house`, `tree`, `lamp`.
- **To hold:** `phone`, `paper`. `paper` shows a few words.
- **To read:** `sign`. Good for the rule.
- **To build with:** `box`, `cylinder`, `ball`. A `box` can have a `surface`: `cobbles`, `brick`, `plaster`, `shingles`, `planks`, `wallpaper`, `quilt` or `grass`.

## Light and sky

| Mood | Use it for |
|---|---|
| `day` | Normal life. The default |
| `overcast` | Gloom without rain |
| `sunset` | The turn, and warm endings |
| `night` | Secrets, and the big event |
| `indoor` | Everyday rooms |
| `cozy` | Lamplit rooms, and family scenes |
| `spotlight` | One person alone, or a stage |
| `rainy` | A wet day. Falling rain isn't included, so build it (see `extending.md`) |
| `rainyNight` | A wet night with lit windows |

`rainy`, `rainyNight` and `cozy` have a softer, richer look than the others. Use one kind for most of a video, so shots match.

## Sounds

| Name | Use it for |
|---|---|
| `knock` | A door. It's three knocks, so use `thud` for a single one |
| `pop` | Something small appearing, or counting |
| `whoosh` | Something fast, or a door flying open |
| `ding` | An idea, or a shop door |
| `boing` | A jump, or a silly fall |
| `thud` | A landing, a slam, the rule |
| `click` | A switch or a lock |
| `buzz` | A phone |

For anything else, use a sound file in `assets/` that the user has the rights to.

## Camera

| Move | Code | Use it for |
|---|---|---|
| Medium | `camera.frame(kid, { size: 'medium' }).pushIn(0.1)` | Someone telling or doing something |
| Close-up | `camera.frame(kid, { size: 'close' }).pushIn(0.1)` | Reactions and jokes. Keep the push small so the head stays in the frame |
| Whole body | `camera.frame(kid, { size: 'full' })` | Sitting, jumping, carrying |
| Whole place | `camera.frame(kid, { size: 'wide' })` | The first look at somewhere new |
| Group | `camera.frame([kid, baker], { size: 'full' })` | Two or three people, about 0.9 apart |
| Look up at | `camera.frame(mayor, { height: -12 })` | Power and threats |
| Look down on | `camera.frame(people, { size: 'full', height: 38 })` | Crowds, or feeling small |
| Reveal | `camera.frame(kid, { size: 'medium' }).pullOut(0.25)` | Showing what's around them |
| Circle | `camera.frame(kid, { angle: -20 }).orbit(25)` | A thoughtful moment |
| Follow | `camera.frame(kid, { size: 'full' }).still()` with `walkTo` | Walking. The camera goes with them |
| Jolt | `.shake({ at: cue('knock'), seconds: 0.35, amount: 0.04 })` | A knock, slam or shock |
| Exact spot | `camera.place([0, 1.7, 8], [0, 1.1, 0])` | Places, and objects without people |
