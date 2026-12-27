export interface Fix {
  name: string;
  explanation: string;
  /** What to send the agent. */
  message: string;
}

function introduction(folder: string): string {
  return `My video project is in this folder:\n${folder}\n\nRead AGENTS.md there first and follow it.`;
}

/** For the first message of a chat, which might be pasted somewhere that can't reach the project. */
function firstIntroduction(folder: string): string {
  return `${introduction(folder)} If you can't open that folder, stop and tell me, because I need to use a different app or give you permission.`;
}

const HOW_TO_HELP = `I'm new to this, so use simple words, ask me one thing at a time, and run any commands yourself.`;

/** Starts the one chat that makes the whole video. The user only has to pick an idea they like. */
export function ideasPrompt(folder: string): string {
  return `I want to make an "In this town" video, and I need an idea.

${firstIntroduction(folder)}

Give me five ideas to pick from. Make them really different from each other: some funny, one creepy and one sad. Then let me say a number, "more" for five new ones, or "you pick".

${HOW_TO_HELP}`;
}

/** Works whether or not they've said which idea they like. */
export const scriptPrompt = `Write the script for the idea I like. If I haven't told you which one, ask me for its number first. If I say "you pick", use your favorite.

Do all the writing yourself, and show me the whole script here. Then give me three numbered ideas for making it better, so I can just say a number.

Don't start on the video until I tell you to.`;

/** What to send back when a script isn't good enough yet. */
export const scriptFixes: Fix[] = [
  {
    name: 'Slow start',
    explanation: 'People decide whether to keep watching in the first couple of seconds. If your story takes a while to get to the weird law, they’re already gone.',
    message: 'Make the first line shorter. Say the law like it’s totally normal, then get me in trouble right away.',
  },
  {
    name: 'Boring middle',
    explanation: 'Every line should be funny or make things worse. If someone is just explaining or thinking, there’s nothing to look at, and people swipe away.',
    message: 'The middle drags. Cut anything we can’t see, and make things go wrong faster.',
  },
  {
    name: 'Obvious twist',
    explanation: 'The ending is only fun if it’s a surprise. If you guessed why the law exists before the story told you, everyone else will too.',
    message: 'I guessed the ending. Give me three other reasons for the law to pick from, and hide the clue inside a joke.',
  },
  {
    name: 'Weak last line',
    explanation: 'The last line is what people remember. It should be a quick joke about something from the beginning, not a lesson or a summary.',
    message: 'Give me five funnier last lines. Each one should joke about something from the beginning.',
  },
  {
    name: 'Sounds like a robot',
    explanation: 'AI loves fancy words and big life lessons. Read your script out loud. If you’d never say it to a friend like that, it needs fixing.',
    message: 'This sounds like an AI wrote it. Make it sound like a kid telling a friend. Short sentences, normal words, no lesson.',
  },
];

/** What to send when something in the video isn't good enough yet. "This" is where they paused. */
export const videoFixes: Fix[] = [
  {
    name: 'Second opinion',
    explanation: 'Not sure what to change? Your agent looks at the whole video with fresh eyes, then fixes the weakest parts.',
    message: 'Look at the whole video as if you’ve never seen it. Find the five weakest shots and fix them, but don’t change the words. Then tell me what you changed, and play it for me.',
  },
  {
    name: 'Boring shot',
    explanation: 'Something should move in every shot, and there should be something to see behind people. If it looks like a photo or feels empty, it’s boring.',
    message: 'This shot is boring. Fill in the background, make something funny happen, and try a better camera angle.',
  },
  {
    name: 'Stiff acting',
    explanation: 'People should change their face or pose right on the word that matters. If they just stand there, the joke doesn’t land.',
    message: 'The people in this shot look stiff. Give them bigger poses and funnier faces, and change them right on the important words.',
  },
  {
    name: 'Too slow',
    explanation: 'Most shots should last one or two seconds. If you feel like skipping ahead, everyone else will too.',
    message: 'This part drags. Split it into more shots with quicker cuts, and keep the words the same.',
  },
  {
    name: 'Flat twist',
    explanation: 'The twist needs a moment to sink in. If it goes by like any other line, people miss it.',
    message: 'The twist doesn’t hit hard enough. Add a short silence right before it, show it in one big simple shot, and start a new song there if we have one.',
  },
  {
    name: 'Weird voice',
    explanation: 'You’re the only one who can hear this, so trust your ears. Flat, rushed and mispronounced lines can all be recorded again.',
    message: 'This line sounds wrong. Record just this line again with more feeling, then play it for me.',
  },
];

/** Continues the same chat. It also works as the first message, for people who bring their own script. */
export function videoPrompt(folder: string): string {
  return `I'm happy with the script, so make the whole video now. If there's no script in this chat yet, ask me to paste mine, and use exactly my words.

${firstIntroduction(folder)}

Don't stop to ask me about each step. If a line is hard to show, find a good way to show it, and tell me about it at the end. Play the video for me in the app when it's ready to watch.

${HOW_TO_HELP}`;
}

/** The caption follows our guide to posting: the law, who it ruined, and no spoilers. */
export const captionPrompt = `Write a caption for posting this video. Say the law, then who it got in trouble, in one or two short sentences. Don't give away the twist, and make it sound like a kid wrote it.

Give me three to pick from. For each one, add a YouTube title under 100 characters.`;

export function changeAssetPrompt(folder: string, name: string, path: string): string {
  return `${introduction(folder)}

Look at "${name}" in ${path}. Your change will show up in every shot that uses it, so check those too.

What to change: `;
}

export function exampleAssetPrompt(folder: string, name: string, path: string): string {
  return `${introduction(folder)}

Use the example "${name}" in this video. Import it from '${path.replace(/\.ts$/, '')}'. If it needs changes, copy it into this project's assets folder and change the copy, because other projects use the example too.

Where to use it: `;
}
