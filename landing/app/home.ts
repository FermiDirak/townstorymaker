/** The home page's words, shared by the web page and its Markdown version, `index.md`. */

export const headline = 'In this town, nobody edits videos.';
export const lede = 'You write a short story. Your AI agent turns it into an “In this town” video. For Mac and Windows, paid once.';
export const included = 'The Studio app for Mac and Windows, the command-line tool your agent uses, and a starter town with its cast.';

export const samples = [
  { name: 'no-sitting', title: 'No Sitting', rule: 'It’s illegal to sit down.' },
  { name: 'no-umbrellas', title: 'No Umbrellas', rule: 'If it rains, you get wet.' },
  { name: 'no-left-turns', title: 'No Left Turns', rule: 'Everything is on the left.' },
];

export const steps = [
  {
    title: 'Write the story',
    text: 'One ridiculous rule, a few short paragraphs, plain words. If you’re stuck, your agent can pitch five ideas. It never changes a line you wrote.',
  },
  {
    title: 'Your agent builds the town',
    text: 'It plans the cast and places, you approve the plan, and it builds every shot in 3D. Cuts and captions follow the voice, word by word.',
  },
  {
    title: 'Ask for changes',
    text: 'Watch it in the app and say what’s wrong. “Shot 12, hold longer” is a complete instruction.',
  },
  {
    title: 'Export and post',
    text: 'You get a 1080 × 1920 MP4 at 30 frames a second, ready for TikTok, Reels and Shorts. The videos you make are yours.',
  },
];

export const questions = [
  {
    question: 'What do I need?',
    answer: 'A Mac with macOS 13 or later, or a PC with Windows 10 or 11. One purchase covers both. You also need an AI agent such as Claude Code or Codex. The agent isn’t included, and its maker may charge you separately for it.',
  },
  {
    question: 'Will it work on my Windows PC?',
    answer: 'On most of them. Windows warns you about new apps like ours, and we show you how to get past that. The exception is a PC with Smart App Control turned on, which can block it. To check yours, open Windows Security, then App & browser control.',
  },
  {
    question: 'Do I need to know how to code or edit?',
    answer: 'No. Your agent writes the code behind each shot. You write the story and tell it what to change.',
  },
  {
    question: 'Whose voice is it?',
    answer: 'Whichever you like. Record your own, connect a text-to-speech service, or start with the voice built into your computer.',
  },
  {
    question: 'Can I add my own characters and music?',
    answer: 'Yes. Ask your agent for new characters and props, load 3D models from Blender as .glb files, and add any music you have the rights to use.',
  },
];
