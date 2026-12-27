export interface Guide {
  /** Its address, and the name of its picture in `public/guides/`. */
  slug: string;
  title: string;
  /** The hook under the title. */
  summary: string;
  /** What's in it, in plain words. AI agents use this to pick a guide. */
  about: string;
  /** What plays beside the title: one of the sample films, with sound, or a silent clip. */
  hero?: { film: string } | { clip: string; alt: string; isWide?: boolean };
}

interface GuideGroup {
  id: string;
  title: string;
  guides: Guide[];
}

export const guidesIntro = 'You don’t need to code, edit or animate. Begin with “Start here”, or jump to wherever you’re stuck.';

/** In the order someone needs them: from "I just saw one of these" to "mine is posted". */
export const guideGroups: GuideGroup[] = [
  {
    id: 'start',
    title: 'Start here',
    guides: [
      { slug: 'make-your-first-video', title: 'How to make an “In this town” video', summary: 'You bring one dumb law. An AI builds the whole town.', about: 'The whole process in six steps, from picking a law to exporting and posting.', hero: { film: 'no-umbrellas' } },
      { slug: 'what-you-need', title: 'What you need, and what it really costs', summary: 'One app, one AI, and a receipt you can show your parents.', about: 'What the app, the AI and a voice cost, what’s free, how to avoid surprise bills, and what parents should know.', hero: { clip: 'thank-you', alt: 'A soaked kid throws their arms up in the rain' } },
      { slug: 'without-roblox-studio', title: 'How to make Roblox-style videos without Roblox Studio or Blender', summary: 'Skip the hard part. Type it instead.', about: 'Compares TownStoryMaker, AI video makers, and Roblox Studio or Blender, with the catch for each. Also covers using Roblox’s name and characters.', hero: { clip: 'no-left', alt: 'The Mayor stands by a no left turn sign with his arms crossed' } },
      { slug: 'first-coding-agent', title: 'Never used a coding agent? Start here', summary: 'It’s like ChatGPT, except it does the work.', about: 'What a coding agent is, which one to get at what age, how to set it up on a Mac, and what to let it do.', hero: { clip: 'hold', alt: 'A director tells a robot to hold a shot of the Mayor', isWide: true } },
    ],
  },
  {
    id: 'write',
    title: 'Write the story',
    guides: [
      { slug: 'story-ideas', title: '50 “In this town” story ideas you can use', summary: 'The judge is a goose. The doctor is a hot dog. Pick one.', about: '50 laws to start a story from, in five moods: funny, creepy, relatable, sad and magical.', hero: { clip: 'my-idea', alt: 'A boy holds up a page that says my idea', isWide: true } },
      { slug: 'script-template', title: 'The “In this town” script template', summary: 'Ten blanks. One dumb law. A twist at the end.', about: 'A ten-line template to fill in, a finished example, a prompt that interviews you, and fixes for a flat script.', hero: { clip: 'meet-the-mayor', alt: 'A boy shows off the Mayor, who holds a script with his name on it', isWide: true } },
      { slug: 'first-line', title: 'How to write a first line nobody scrolls past', summary: 'Say something ridiculous like it’s completely normal.', about: 'Four weak openings with their fixes, what to show in the first shot, and a prompt that writes ten first lines.', hero: { film: 'no-sitting' } },
      { slug: 'twist-ending', title: 'How to write a twist people watch twice', summary: 'Hide the clue early, then make it hurt.', about: 'How to pick the secret reason for a law and hide a clue to it, with five example twists and a prompt.', hero: { film: 'no-left-turns' } },
    ],
  },
  {
    id: 'build',
    title: 'Build the town',
    guides: [
      { slug: 'make-a-character', title: 'How to make your own Roblox-style character', summary: 'One loud color, one shape, one weird thing.', about: 'How to design a character people recognize at a glance, with eight to copy and a prompt for making your own.', hero: { clip: 'cast-mayor', alt: 'The Mayor poses on a stage', isWide: true } },
      { slug: 'reaction-faces', title: 'How to get those funny reaction faces', summary: 'Pick the right face, and swap it on the right word.', about: 'The ten faces, when to use each, how to change them on the right word, and a prompt that checks the whole video.', hero: { clip: 'looked', alt: 'The Mayor’s face goes from blank to shocked' } },
      { slug: 'viral-look', title: 'How to get the look of the viral videos', summary: 'Cut faster, creep closer, and don’t shake everything.', about: 'Shot length, camera moves, shot sizes, camera shake and lighting, with a prompt that re-cuts a slow video.', hero: { film: 'no-umbrellas' } },
      { slug: 'fix-a-shot', title: 'Shot looks wrong? Here’s what to tell your agent', summary: 'Find your weird shot. Copy the fix. Move on.', about: 'Messages to send your agent for twelve common problems, such as a head cut off or a shot that’s too dark.', hero: { clip: 'soaked-mayor', alt: 'The Mayor stands in the rain, soaked and annoyed', isWide: true } },
    ],
  },
  {
    id: 'post',
    title: 'Post it and grow',
    guides: [
      { slug: 'post-your-video', title: 'How to post to TikTok, Shorts and Reels', summary: 'Three apps, one video, and the setting that hides it from everyone.', about: 'Getting the video onto a phone, captions, covers, and the privacy and AI label settings on TikTok, YouTube and Instagram.', hero: { clip: 'bread', alt: 'A boy marches down the street with a loaf of bread' } },
      { slug: 'no-views', title: 'Why isn’t my video getting views?', summary: 'There’s a graph of the moment they left. Go look.', about: 'How to find where viewers stop watching, what each graph shape means and how to fix it, and which settings hide a video.', hero: { clip: 'mayor-window', alt: 'The Mayor watches the rain alone from his window' } },
      { slug: 'make-a-series', title: 'How to turn one video into a series', summary: 'Keep the town, change the law, and don’t repeat yourself.', about: 'What to keep and what to change between episodes, a prompt for five new ideas, and how to reuse your characters.', hero: { clip: 'lineup', alt: 'Five townspeople in a row on the street', isWide: true } },
      { slug: 'make-money', title: 'Can you make money from “In this town” videos?', summary: 'What each app wants first, and the rules if you’re under 18.', about: 'What TikTok, YouTube and Instagram require before they pay, what can lose you the money, and the rules for under-18s.', hero: { clip: 'famous', alt: 'The whole town takes a bow on a stage', isWide: true } },
    ],
  },
];

export const allGuides = guideGroups.flatMap(({ guides }) => guides);
