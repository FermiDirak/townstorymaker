# Landing page

The page that sells the TownStorymaker download, built with Next.js.

```sh
bun install
bun run dev
```

## Before publishing

Copy `.env.example` to `.env.local`, or set the same variables on your host, then build:

- `NEXT_PUBLIC_CHECKOUT_URL`: where the buy buttons go. Until it's set, they say the shop isn't open yet.
- `NEXT_PUBLIC_SITE_URL`: the site's address, for the preview image when the page is shared.

## Videos

`public/videos/` holds each video with a poster image of the same name. Replace a file to change what plays. Titles are in `app/page.tsx`.

`videos/` holds the TownStorymaker projects for `trailer` and `no-left-turns`. The trailer was rendered at 1920 × 1080 with a temporary change to the export size, camera shape and captions. The app itself only exports 1080 × 1920.
