# Shared assets

Every TownStorymaker project on this computer can use what's in here. To open this folder, choose File > Show Shared Assets in the app.

| Folder | What to drop in |
|---|---|
| `faces` | A square `.png` with a see-through background. 512 x 512 or bigger stays sharp in close-ups. |
| `shirts`, `pants` | A `.png` on the shirt or pants template (585 x 559, or the same shape but bigger). |
| `hair`, `accessories` | An `.obj` and a `.png` with the same name. The model's origin is the neck, and the head is 0.415 tall. |
| `music` | Songs, as `.mp3`, `.wav`, `.m4a`, `.aac`, `.ogg` or `.flac`. The Music tab in Assets shows them. |
| `examples` | A `.ts` file for each character or object. They show up in every project's Assets tab, marked "example". |
| `building` | Small parts the examples are made from. |

Then ask your agent to use it by name, such as "give the kid the puzzled face". In code:

```ts
import puzzled from 'sharedAssets/faces/puzzled.webp';

kid.face(puzzled, { at: cue('whose') });
```

Only add files you have the rights to use.

The hair, beard, moustache, faces, jeans, slacks and denim jacket that come with the app were made by other people, and belong to them.
