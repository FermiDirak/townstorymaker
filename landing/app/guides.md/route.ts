import { guideList } from '../guides/guideList';
import { guidesIntro } from '../guides/guides';
import { link, markdownResponse } from '../markdown';

export const dynamic = 'force-static';

const markdown = `# Make your own “In this town” video

${guidesIntro}

${guideList()}

---

- [About TownStoryMaker](${link('/index.md')})
- [Web version of this page](${link('/guides')})
`;

export function GET() {
  return markdownResponse(markdown, '/guides');
}
