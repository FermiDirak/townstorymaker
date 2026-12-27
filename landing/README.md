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

## For AI agents

`/llms.txt` is a map of the site. It takes the guides from `app/guides/guides.ts`, so a new guide shows up by itself.

Every page has a Markdown version, at its own address plus `.md` (`/index.md` for the home page). Asking for the normal address with an `Accept: text/markdown` header works too.

- **Home page:** both versions take their words from `app/home.ts`. If you add a section to `app/page.tsx`, add it to `app/index.md/route.ts` too.
- **Guides:** `app/guides/toMarkdown.ts` turns the same components into Markdown, so there's nothing extra to write. Pictures become their alt text and a link. Wrap things like “tap one” in `WebOnly`, and what should replace them in `MarkdownOnly`.
- **Anything new:** send it with `markdownResponse` from `app/markdown.ts`, add a rewrite in `next.config.ts`, name it in the page's `alternates`, and link to it from `app/llms.txt/route.ts`.

## The live town

The town behind the first and last sections runs the app's own engine from `../client/src/engine`, so changes to the engine show up here too. The street comes from `videos/trailer/assets`, so changing the trailer's houses changes the page as well. When hosting, set this folder as the root but keep the files outside it available to the build.

- `town/cast.ts`: the people, and what they say when clicked.
- `town/hair.ts`, `town/faces.ts`: hair, beards and reaction faces made for this page.
- `town/clothes/paint.py`: paints the clothes in `public/town/` that only this page uses.

Visitors download everything in `public/`, and this repo is public, so don't put Roblox catalog items or other people's faces there.

## Videos

`public/videos/` holds each video with a poster image of the same name. Replace a file to change what plays. Titles are in `app/home.ts`. `public/stills/studio.jpg` is a screenshot of the app.

`videos/` holds the TownStoryMaker project for each video. Their hair, clothes and faces come from the app's shared assets (File > Show Shared Assets), which aren't in git because some of them are Roblox catalog art.

The theme in every video is "ytmp4-Roblox-In-this-Town-background-Music-MP3.mp3", from the app's own library. It isn't in git, and we haven't found who owns it. `videos/music/` holds pieces written for this page, such as "Somebody Kept It" for two of the endings. `compose.py` makes them again, as `.wav` files. To open the projects on another computer, add the songs in the app's Music tab.

Each project's `voice/` folder has one Fish Audio recording per line, made with the free model, `s3-pro-free`. Fish's terms limit free use to personal, non-commercial projects, so record them again with a paid model before the page goes live. The voices are:

- **Narrator:** `eb4bcc6dbb634e9eaee239c94266935e`
- **Grandma and Mrs. Alvarez:** `343741ff232043e59418cd26aa16606f`
- **Mayor:** `3d40669a01e045329ab4d6d7e25ce10e`

The trailer was rendered at 1920 × 1080 with a temporary change to the export size, camera shape and captions. The app itself only exports 1080 × 1920.
