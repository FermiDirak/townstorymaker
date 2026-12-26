# Landing page

The page that sells the TownStoryMaker download, built with Next.js.

```sh
bun install
bun run dev
```

## Before publishing

Copy `.env.example` to `.env.local`, or set the same variables on your host, then build:

- `NEXT_PUBLIC_CHECKOUT_URL`: where the buy buttons go. Until it's set, they say the shop isn't open yet.
- `NEXT_PUBLIC_SITE_URL`: the site's address, for the preview image when the page is shared.

## The live town

The town behind the first and last sections, and the "Pass a law" film, run the app's own engine from `../client/src/engine`, so changes to the engine show up here too. `town/cast.ts` holds the people and what they say when clicked. When hosting, set this folder as the root but keep the files outside it available to the build.

## Videos

`public/videos/` holds each video with a poster image of the same name. Replace a file to change what plays. Titles are in `app/page.tsx`. `public/stills/studio.jpg` is a screenshot of the app.

`videos/` holds the TownStoryMaker project for each video. Their hair, clothes and faces come from the app's shared assets (File > Show Shared Assets), which aren't in git because some of them are Roblox catalog art.

`videos/music/` holds the background music, which was written for this page. `compose.py` makes it again, as `.wav` files. To open the projects on another computer, add the songs in the app under Assets > Music.

Each project's `voice/` folder has one Fish Audio recording per line, made with the free model, `s3-pro-free`. Fish's terms limit free use to personal, non-commercial projects, so record them again with a paid model before the page goes live. The voices are:

- **Narrator:** `eb4bcc6dbb634e9eaee239c94266935e`
- **Grandma and Mrs. Alvarez:** `343741ff232043e59418cd26aa16606f`
- **Mayor:** `3d40669a01e045329ab4d6d7e25ce10e`

The trailer was rendered at 1920 × 1080 with a temporary change to the export size, camera shape and captions. The app itself only exports 1080 × 1920.
