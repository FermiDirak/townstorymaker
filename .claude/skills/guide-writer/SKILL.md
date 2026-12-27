---
name: guide-writer
description: Write, rewrite or review a guide for the TownStoryMaker landing page (landing/app/guides). Use when asked to write a guide, blog post or article for the site, flesh out a "Coming soon" guide, change guide titles or subtitles, or check a published guide for outdated facts.
---

# Writing a TownStoryMaker guide

A guide helps someone make their own "In this town" video. It should be worth reading even if they never buy the app.

Paths below start at the repo root.

## 1. Get to know the app first

Don't write from memory or from this file alone. The app changes, and readers will look for the exact buttons you name.

1. **What it is:** read `README.md` and `landing/app/page.tsx`, which holds what we promise buyers.
2. **What the user sees:** in `client/src/renderer/src/studio/`, read `HomePage.tsx`, `InstructionsPage.tsx`, `ScriptStep.tsx`, `VideoStep.tsx`, `VoicePage.tsx`, `MusicPage.tsx`, `AssetsPage.tsx`, `EditorPage.tsx` and `prompts.ts`. Follow one project from **New project** to **Export**, noting the button names.
3. **What the agent does:** read `shared/starter/agentInstructions.md`, then the files in [shared/starter/references/](../../../shared/starter/references/). They hold what we know about making these videos, so take craft advice from there. Always read `titles-and-scripts.md`, `title-script-style.md` and `script-rules.md`. Then read what your topic needs:

   | Topic | Read |
   |---|---|
   | Characters, places, faces | `catalogue.md`, `extending.md` |
   | Shots, cameras, pacing | `writing-shots.md`, `quality-review.md` |
   | Voices | `voice.md` |
   | Music, captions, the edit | `episode-format.md`, `episode-example.md` |
   | Fixing problems | `troubleshooting.md`, `quality-review.md` |

   They're written for an agent. Translate them for a person, and leave out code and file formats.
4. **What comes out:** read a script in `landing/videos/*/script.md`, and look at frames from the finished video in `landing/public/videos/`.
5. **How guides sound:** read two finished ones in `landing/app/guides/articles/`, so yours fits and doesn't repeat them.

Reading is usually enough. Launching the app takes over the user's mouse and keyboard, so do it only if something can't be learned from the code, and once per task at most.

If the app, the README and the site disagree, trust the app's code and tell the user about the mismatch.

## 2. Know the reader

Someone with a short attention span who tapped an ad on TikTok. They're a teen or another non-technical person, they want to make a short, and they've never built anything in their life.

- They're on a phone, with a thumb ready to scroll away. The first screen has to earn the second.
- They've never used a terminal, Blender or a coding agent, and don't know those words. "An AI app" is enough until the difference matters.
- They want something to show their friends, soon.
- They may have little money and need a parent to pay.
- They worry about cost, whether it's hard, copyright, and getting no views.

The first drafts of the "Start here" guides were 1,000 words each, correct, and rejected as very bad: they read like manuals. Being thorough is not the goal. Getting someone to try it is.

## 3. Know what we sell

TownStoryMaker is a desktop app that works with the user's own coding agent, such as Codex or Claude Code. They write the story, the agent builds it in 3D, and they watch, ask for changes and export a vertical video.

Its honest advantages: the same characters and town in every shot, one shot can be fixed without redoing the rest, captions follow the voice, and the agent doesn't change the user's words.

The sample videos use painted clothes, sculpted hair and extra faces that don't come with the app: a buyer's characters start as plain colored blocks unless they add their own files. Check `client/src/main/sharedAssets.ts` for whether that's changed, and don't promise that look.

Every person in a guide picture still has to be in that look: round head, painted clothes, sculpted hair (`style: 'classic'`). Never show the plain `block` style, and never draw people as flat shapes in SVG or CSS. If no clip or picture fits, make a new one with the app's engine from the sample characters, and recolor their clothes for new people. Render at 9:16 and crop, because other shapes come out squashed.

Its honest limits: the agent costs extra or has limited free use, good voices are paid for separately, and it doesn't run on phones. Check the README for which computers it supports and whether there's a download yet.

**How to mention it:**
- Solve the problem first. Bring up the app where it really saves work, a few times at most.
- It's one of the easy ways. Never word a comparison so that ours sounds like the hard one. The hard way is Roblox Studio or Blender.
- Say who it isn't for. That earns trust.
- The page already ends with a buy section and a link to the next guide. Don't add a sales pitch, summary or conclusion.
- Link the app to `/#buy`. Don't promise a release date, or a download that doesn't exist.

## 4. Write it

- **300 to 400 words.** Idea lists can run longer. If a sentence can go, it goes.
- **Open with a hook:** a surprise, a promise or a joke, in one or two short lines. No warm-up.
- **Show something on every screen of a phone:** a clip, a chat, a real app screen, a receipt. Then write the one line it needs. Never stack more than two paragraphs.
- **One idea per step.** Headings are orders or jokes: "Boss it around", not "Requesting changes".
- **Write like a text to a friend.** Short sentences, plain words, no jargon.
- **Be dry and a little funny**, like the videos. A joke never replaces an instruction.
- **Give them something to copy:** real laws, lines and prompts. Make up new ones instead of borrowing from other people's videos.
- **Keep only the warnings that matter** (age, money, passwords, copyright), one line each. Put anything longer for parents in one box they can hand over.
- **Avoid** hedging, hype, em dashes, emoji, and invented quotes, reviews or numbers. Don't promise views, income, or how long it takes.
- Use American spelling, sentence case for headings, and curly quotes in visible text.
- Titles say what the reader would search for. Subtitles are the hook.

Match `MakeYourFirstVideo.tsx` for steps, `StoryIdeas.tsx` for lists, and `TwistEnding.tsx` for teaching with examples the reader can guess at. Their example laws are taken, so make up new ones.

## 5. Check every outside fact

Prices, plans, age limits, setup steps and platform rules change, and a wrong one costs a reader money.

- Open a page for each fact now, preferably the company's own. If you can't confirm it, leave it out or say it varies.
- Treat other tools' blogs as marketing, and be fair to competitors.
- List the pages in `Sources`, with the month you checked them. It stays folded up.
- Make sure the other guides don't say something different.

**Young readers:**
- Check the minimum age of every service before suggesting it, and say when a parent has to agree or hold the account. Coding agents differ on this: when last checked, in December 2026, Claude was for adults only, while Codex allowed 13 and up with a parent's permission.
- Never tell them to share or paste passwords, card numbers or API keys, or to approve everything an agent asks.
- Be honest about music copyright.

**Names we don't own:** never suggest that Roblox, an AI company or [Gneef](https://www.youtube.com/@Gneef), who created the format, is connected to us. Say "Roblox-style", and don't use Roblox's logo or assets.

## 6. Build it

1. Find the guide's `slug`, title and summary in `landing/app/guides/guides.ts`. Add an entry if it's new. Its `about` says plainly what's in the guide, for AI agents choosing what to read.
2. Write `landing/app/guides/articles/<Name>.tsx`: a default-exported component that returns a fragment. The page adds the title and summary, so start with a paragraph.
3. Add it to `landing/app/guides/articles/index.ts`. That opens its card, which says "Coming soon" until then.

Use what's there:
- From `landing/components/GuideParts.tsx`: `Step` (a numbered step), `Chat` (an example conversation), `Scenes` (clips to swipe through), `Prompt` (with a Copy button), `Tip` (one per guide) and `Sources`.
- `Clip` from `landing/components/Clip.tsx`: a silent loop from `landing/public/guides/clips/`. Each is an `.mp4` of 1 to 6 seconds and about 1 Mbps, with a `.jpg` of the same name. Cut new ones from `landing/public/videos/`. The clip has to show what the words beside it say.
- Pictures in `landing/public/guides/pics/`, made with the app's own engine: every face, shot sizes, and broken shots beside fixed ones.
- `hero` in `guides.ts`: what plays beside the title.
- App screens in `landing/public/guides/app/`. Check that they match the current app, and crop them so the words can be read on a phone.
- `PRICE` from `landing/app/price.ts`. Never type our price.
- `next/image` inside `<figure>`, with alt text. Each guide has a 640 × 480 picture at `landing/public/guides/<slug>.jpg`. Some are placeholders. Look at any picture before using it, and check that screenshots match the current app.

AI agents read a Markdown version of each guide, made from the same component. Give every picture alt text that says what matters in it. If something only makes sense on the web page, such as “tap one” or “follow the colors”, wrap it in `WebOnly` and put what should replace it in `MarkdownOnly`. Then read the guide's address plus `.md` to check it.

Only link to guides that are listed in `articles/index.ts`.

## 7. Before you say it's done

- Scroll through it on a phone-sized screen. Wherever you'd stop reading, cut or add something to look at.
- Compare every button and tab name with the app's code.
- Run `bun run typecheck` in `landing/`.
- Look at the page at phone and desktop widths. Click the links and the Copy buttons.
- Leave the changes uncommitted, and don't deploy unless asked.
- Tell the user what you couldn't confirm, and anything in the app or site that contradicts the guide.

This repo is public, so keep private details about the user out of guides and out of this file.
