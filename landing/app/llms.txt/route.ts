import { GITHUB_URL } from '../../components/TopBar';
import { guideList } from '../guides/guideList';
import { lede } from '../home';
import { link } from '../markdown';

export const dynamic = 'force-static';

/** A map of the site for AI agents, in the format from https://llmstxt.org. */
const map = `# TownStoryMaker

> ${lede}

“In this town” videos are short, vertical, Roblox-style stories about a town with one ridiculous law.

## About the app

- [TownStoryMaker](${link('/index.md')}): what it does, how it works, the price, what you need, and three sample stories
- [Buy page](${link('/buy')}): what comes with the app, and what you need to run it
- [Source code](${GITHUB_URL}): the app’s code on GitHub

${guideList('Guides: ')}
`;

export function GET() {
  return new Response(map, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
