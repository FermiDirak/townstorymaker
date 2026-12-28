import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GITHUB_URL } from '../../components/TopBar';
import { headline, included, lede, questions, samples, steps } from '../home';
import { link, markdownResponse } from '../markdown';
import { needs } from '../needs';
import { CHECKOUT_URL, PRICE } from '../price';

export const dynamic = 'force-static';

/** The story told in a video, as a quote. Its first line is the title, which is left out. */
function story(name: string) {
  const script = readFileSync(join(process.cwd(), 'videos', name, 'script.md'), 'utf8');
  return script.trim().split('\n').slice(1).join('\n').trim().replace(/^/gm, '> ').replace(/ $/gm, '');
}

const markdown = `# TownStoryMaker

> ${lede}

${headline} [Watch the trailer](${link('/videos/trailer.mp4')}).

## Sample videos

Every one of these started as a page of plain writing.

${samples.map(({ name, title, rule }) => `### ${title}

${rule} [Watch the video](${link(`/videos/${name}.mp4`)}). The whole story:

${story(name)}`).join('\n\n')}

## How it works

${steps.map(({ title, text }, index) => `${index + 1}. **${title}.** ${text}`).join('\n')}

## Price

${PRICE}, paid once.

What’s included: ${included}

Before you buy, or help someone buy, check that they have both of these:

${needs.map(({ title, text }) => `- **${title}:** ${text}`).join('\n')}

${CHECKOUT_URL ? `[Buy the app](${CHECKOUT_URL}). The download link comes by email, and there are 14 days to [ask for a refund](${link('/refunds.md')}).` : 'The shop isn’t open yet.'}

## Questions

${questions.map(({ question, answer }) => `### ${question}

${answer}`).join('\n\n')}

## Links

- [Home page](${link('/')})
- [Guides](${link('/guides.md')}): how to write, make and post “In this town” videos
- [Every page on this site](${link('/llms.txt')})
- [Source code on GitHub](${GITHUB_URL})
`;

export function GET() {
  return markdownResponse(markdown, '/');
}
