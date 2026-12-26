import agentInstructions from './agentInstructions.md' with { type: 'text' };
import storyGuide from './storyGuide.md' with { type: 'text' };
import voiceGuide from './voiceGuide.md' with { type: 'text' };

export default function starterFiles(title: string): Record<string, string> {
  return {
    'script.md': `# ${title}\n\nIn this town, it's illegal to sit down. Except for me.\n`,
    'AGENTS.md': agentInstructions,
    'story-guide.md': storyGuide,
    'voice-guide.md': voiceGuide,
    'CLAUDE.md': '@AGENTS.md\n',
    '.gitignore': '.tsmaker/\nrenders/\n',
  };
}
