import agentInstructions from './agentInstructions.md' with { type: 'text' };
import catalogue from './references/catalogue.md' with { type: 'text' };
import episodeExample from './references/episode-example.md' with { type: 'text' };
import episodeFormat from './references/episode-format.md' with { type: 'text' };
import extending from './references/extending.md' with { type: 'text' };
import qualityReview from './references/quality-review.md' with { type: 'text' };
import scriptRules from './references/script-rules.md' with { type: 'text' };
import titleScriptStyle from './references/title-script-style.md' with { type: 'text' };
import titlesAndScripts from './references/titles-and-scripts.md' with { type: 'text' };
import troubleshooting from './references/troubleshooting.md' with { type: 'text' };
import voice from './references/voice.md' with { type: 'text' };
import writingShots from './references/writing-shots.md' with { type: 'text' };

const references = {
  'catalogue.md': catalogue,
  'episode-example.md': episodeExample,
  'episode-format.md': episodeFormat,
  'extending.md': extending,
  'quality-review.md': qualityReview,
  'script-rules.md': scriptRules,
  'title-script-style.md': titleScriptStyle,
  'titles-and-scripts.md': titlesAndScripts,
  'troubleshooting.md': troubleshooting,
  'voice.md': voice,
  'writing-shots.md': writingShots,
};

export default function starterFiles(title: string): Record<string, string> {
  return {
    'script.md': `# ${title}\n\n<!-- The story goes here. -->\n`,
    'AGENTS.md': agentInstructions,
    'CLAUDE.md': '@AGENTS.md\n',
    '.gitignore': '.tsmaker/\nrenders/\n',
    ...Object.fromEntries(Object.entries(references).map(([name, text]) => [`references/${name}`, text])),
  };
}
