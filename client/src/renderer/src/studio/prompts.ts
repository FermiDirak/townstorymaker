export interface Prompt {
  title: string;
  detail: string;
  text: string;
}

export interface CurrentShot {
  shotId: string;
  word: string | null;
}

function introduction(folder: string): string {
  return `My video project is in this folder:\n${folder}\n\nRead AGENTS.md there first and follow it.`;
}

export function ownStoryPrompt(folder: string): Prompt {
  return {
    title: 'I have a story',
    detail: "Your agent asks for the story if it isn't in script.md yet. It won't change your words.",
    text: `${introduction(folder)}

I already have a story. If script.md still has the sample about sitting down, ask me for mine and save it there word for word.

Then make the video. Show me your plan before you build any shots.`,
  };
}

export function newStoryPrompt(folder: string): Prompt {
  return {
    title: 'Help me write one',
    detail: 'Your agent suggests ideas, and you pick one and approve the words.',
    text: `${introduction(folder)}

I need help with the story. Read story-guide.md, then give me five ideas to choose from. Write the one I pick, and save it in script.md once I approve it.

Then make the video. Show me your plan before you build any shots.`,
  };
}

export function recordVoicePrompt(folder: string): string {
  return `${introduction(folder)}

Record the voices with Fish. Read voice-guide.md first. Record one line and let me hear it before you do the rest.`;
}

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

export function improvementPrompts(folder: string, shot: CurrentShot | null): Prompt[] {
  return [
    ...(shot ? [{
      title: 'Change this shot',
      detail: 'For the moment showing in the Editor. Finish the last line yourself.',
      text: `${introduction(folder)}

Look at the shot "${shot.shotId}"${shot.word ? `, at the word "${shot.word}"` : ''}. Leave the other shots alone.

What to change: `,
    }] : []),
    {
      title: 'Review the whole video',
      detail: 'Your agent looks at every shot and fixes the weakest ones.',
      text: `${introduction(folder)}

Look at the whole video as if you were seeing it for the first time. Find the five weakest shots: unclear, empty, repetitive, or with stiff acting.

Tell me what's wrong with each one, fix them, then run the check again. Don't change the script.`,
    },
    {
      title: 'Continue in a new chat',
      detail: 'For when a chat gets long, or you come back another day.',
      text: `${introduction(folder)}

We've already started this video. Read direction.md and episode.json, look at the video so far, and run the check.

Then tell me what's done and what's left.`,
    },
  ];
}
