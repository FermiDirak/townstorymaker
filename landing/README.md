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

`videos/` holds the TownStoryMaker projects for `trailer`, `no-left-turns` and `no-sitting`. Their hair, clothes and faces come from `videos/sharedAssets/`, which stays out of git because some of it is Roblox catalog art. Without that folder, the projects won't open. The trailer was rendered at 1920 × 1080 with a temporary change to the export size, camera shape and captions. The app itself only exports 1080 × 1920.
