export interface Guide {
  /** Its address, and the name of its picture in `public/guides/`. */
  slug: string;
  title: string;
  summary: string;
  /** What plays beside the title: one of the sample films, with sound, or a silent clip. */
  hero?: { film: string } | { clip: string; alt: string; isWide?: boolean };
}

interface GuideGroup {
  id: string;
  title: string;
  guides: Guide[];
}

/** In the order someone needs them: from "I just saw one of these" to "mine is posted". */
export const guideGroups: GuideGroup[] = [
  {
    id: 'start',
    title: 'Start here',
    guides: [
      { slug: 'make-your-first-video', title: 'How to make an “In this town” video', summary: 'You bring one dumb law. An AI builds the whole town.', hero: { film: 'no-umbrellas' } },
      { slug: 'what-you-need', title: 'What you need, and what it really costs', summary: 'One app, one AI, and a receipt you can show your parents.', hero: { clip: 'thank-you', alt: 'A soaked kid throws their arms up in the rain' } },
      { slug: 'without-roblox-studio', title: 'How to make Roblox-style videos without Roblox Studio or Blender', summary: 'Skip the hard part. Type it instead.', hero: { clip: 'no-left', alt: 'The Mayor stands by a no left turn sign with his arms crossed' } },
      { slug: 'first-coding-agent', title: 'Never used a coding agent? Start here', summary: 'It’s like ChatGPT, except it does the work.', hero: { clip: 'hold', alt: 'A director tells a robot to hold a shot of the Mayor', isWide: true } },
    ],
  },
  {
    id: 'write',
    title: 'Write the story',
    guides: [
      { slug: 'story-ideas', title: '50 “In this town” story ideas you can use', summary: 'The judge is a goose. The doctor is a hot dog. Pick one.', hero: { clip: 'my-idea', alt: 'A boy holds up a page that says my idea', isWide: true } },
      { slug: 'script-template', title: 'The “In this town” script template', summary: 'Ten blanks. One dumb law. A twist at the end.', hero: { clip: 'meet-the-mayor', alt: 'A boy shows off the Mayor, who holds a script with his name on it', isWide: true } },
      { slug: 'first-line', title: 'How to write a first line nobody scrolls past', summary: 'Say something ridiculous like it’s completely normal.', hero: { film: 'no-sitting' } },
      { slug: 'twist-ending', title: 'How to write a twist people watch twice', summary: 'Hide the clue early, then make it hurt.', hero: { film: 'no-left-turns' } },
    ],
  },
  {
    id: 'build',
    title: 'Build the town',
    guides: [
      { slug: 'make-a-character', title: 'How to make your own Roblox-style character', summary: 'One loud color, one shape, one weird thing.', hero: { clip: 'cast-mayor', alt: 'The Mayor poses on a stage', isWide: true } },
      { slug: 'reaction-faces', title: 'How to get those funny reaction faces', summary: 'Pick the right face, and swap it on the right word.', hero: { clip: 'looked', alt: 'The Mayor’s face goes from blank to shocked' } },
      { slug: 'viral-look', title: 'How to get the look of the viral videos', summary: 'Cut faster, creep closer, and don’t shake everything.', hero: { film: 'no-umbrellas' } },
      { slug: 'fix-a-shot', title: 'Shot looks wrong? Here’s what to tell your agent', summary: 'Find your weird shot. Copy the fix. Move on.', hero: { clip: 'soaked-mayor', alt: 'The Mayor stands in the rain, soaked and annoyed', isWide: true } },
    ],
  },
  {
    id: 'post',
    title: 'Post it and grow',
    guides: [
      { slug: 'post-your-video', title: 'How to post to TikTok, Shorts and Reels', summary: 'Three apps, one video, and the setting that hides it from everyone.', hero: { clip: 'bread', alt: 'A boy marches down the street with a loaf of bread' } },
      { slug: 'no-views', title: 'Why isn’t my video getting views?', summary: 'There’s a graph of the moment they left. Go look.', hero: { clip: 'mayor-window', alt: 'The Mayor watches the rain alone from his window' } },
      { slug: 'make-a-series', title: 'How to turn one video into a series', summary: 'Keep the town, change the law, and don’t repeat yourself.', hero: { clip: 'lineup', alt: 'Five townspeople in a row on the street', isWide: true } },
      { slug: 'make-money', title: 'Can you make money from “In this town” videos?', summary: 'What each app wants first, and the rules if you’re under 18.', hero: { clip: 'famous', alt: 'The whole town takes a bow on a stage', isWide: true } },
    ],
  },
];

export const allGuides = guideGroups.flatMap(({ guides }) => guides);
