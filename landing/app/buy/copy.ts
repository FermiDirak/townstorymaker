/** The buy page's words. The pop-up behind its buttons uses `needs` too. */

export const needs = [
  {
    title: 'A Mac or a Windows PC',
    short: 'macOS 13 or later, or Windows 10 or 11. Chromebooks, phones and tablets can’t run it.',
    text: 'A Mac with macOS 13 or later, or a PC with Windows 10 or 11. One purchase covers both. It won’t run on a Chromebook, a phone or a tablet.',
    link: { label: 'Some Windows PCs block it. Check yours.', href: '/#questions' },
  },
  {
    title: 'An AI agent',
    short: 'Such as ChatGPT’s Codex, Claude Code or Google’s Antigravity. It does the building, and it isn’t included.',
    text: 'It does the building, so the app is no use without one. ChatGPT’s Codex, Claude Code and Google’s Antigravity all work. It’s a separate app, and its maker may charge you for it.',
    link: { label: 'Don’t have one? Set one up first.', href: '/guides/first-ai-agent' },
  },
];

/** What's in client/resources/sharedAssets and shared/starter/references/catalogue.md. */
export const assets = [
  { title: '6 characters', text: 'A mayor, a baker, a grandma, a teacher, a teenager and a kid.' },
  { title: '18 faces', text: 'Smug, crying, fed up, cross-eyed. Swap them mid-sentence.' },
  { title: 'A wardrobe', text: 'Hair, beards, hoodies, cardigans, aprons and one very tall hat.' },
  { title: 'A whole street', text: 'Townhouses, rooms and a stage, with lanterns, trees and furniture.' },
  { title: '9 kinds of light', text: 'Sunny day, rainy night, or one lonely spotlight.' },
  { title: '12 poses, 8 sounds', text: 'Point, shrug, facepalm. Knock, boing, thud.' },
];

export const faces = ['happy', 'shocked', 'angry', 'smug', 'crying'];

export const features = [
  { title: 'Make it by chatting', text: 'Your agent helps with the story, builds every shot and fixes what you don’t like. You never touch a timeline.' },
  { title: 'Watch it as it’s built', text: 'Shots show up in the app as they’re made. Play it, pause it, and click any shot to jump there.' },
  { title: 'Captions that keep up', text: 'They pop up one word at a time, in step with the voice.' },
  { title: 'Any voice you like', text: 'Start free with your computer’s voice. Connect Fish Audio for better ones, or record your own.' },
  { title: 'No covered captions', text: 'See where TikTok, Reels and Shorts put their buttons before you post.' },
  { title: 'One button to export', text: 'You get a 1080 × 1920 MP4 at 30 frames a second. The videos you make are yours.' },
];

export const comparison = [
  { topic: 'The cast', alone: 'Starts from nothing, and people can change between shots.', together: 'The same Mayor in every shot, hat and all.' },
  { topic: 'Fixing one bit', alone: 'Explain it again, and hope the rest survives.', together: '“Shot 12, hold longer.” The other shots stay put.' },
  { topic: 'Voice and captions', alone: 'Find the tools and line it all up yourself.', together: 'Cuts and captions follow the voice, word by word.' },
  { topic: 'Knowing the format', alone: 'Knows a bit about everything.', together: 'Comes with guides to laws, first lines, faces and twists.' },
  { topic: 'Seeing it', alone: 'A folder of files.', together: 'Press play. Pause on a shot, and your agent knows which one you mean.' },
];
