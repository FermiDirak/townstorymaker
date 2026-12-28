import { link, markdownResponse } from '../../markdown';
import { policyMarkdown } from '../../policyMarkdown';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(policyMarkdown).map((page) => ({ page }));
}

/** The policy pages as Markdown. `next.config.ts` sends `/terms.md` and the others here. */
export async function GET(_: Request, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  return markdownResponse(`${policyMarkdown[page]!}
---

- [About TownStoryMaker](${link('/index.md')})
- [Every page on this site](${link('/llms.txt')})
- [Web version of this page](${link(`/${page}`)})
`, `/${page}`);
}
