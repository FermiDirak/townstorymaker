import { GITHUB_URL } from '../../components/TopBar';
import { guideList } from '../guides/guideList';
import { lede } from '../home';
import { link } from '../markdown';

export const dynamic = 'force-static';

/** A map of the site for AI agents, in the format from https://llmstxt.org. */
const map = `# TownStoryMaker

> ${lede}

“In this town” videos are short, vertical, Roblox-style stories about a town with one ridiculous law.

Every page has a Markdown version: add \`.md\` to its address.

## About the app

- [TownStoryMaker](${link('/index.md')}): what it does, how it works, the price, what you need, where to buy it, and three sample stories
- [Source code](${GITHUB_URL}): the app’s code on GitHub

${guideList('Guides: ')}

## Optional

- [Refunds](${link('/refunds.md')}): how to get your money back within 14 days
- [Terms](${link('/terms.md')}): the rules for buying and using the app
- [Privacy](${link('/privacy.md')}): what we and the services we use can see
`;

export function GET() {
  return new Response(map, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
