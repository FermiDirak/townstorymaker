import { createElement } from 'react';
import { samples } from '../../../home';
import { link, markdownResponse } from '../../../markdown';
import { articles } from '../../articles';
import { allGuides, type Guide } from '../../guides';
import { clip, toMarkdown } from '../../toMarkdown';

const written = allGuides.filter(({ slug }) => articles[slug]);

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return written.map(({ slug }) => ({ slug }));
}

/** What plays beside the title. Some guides talk about it. */
function describeHero(hero: Guide['hero']) {
  if (!hero) return '';
  if ('clip' in hero) return `${clip(hero.clip, hero.alt)}\n\n`;
  const title = samples.find(({ name }) => name === hero.film)?.title;
  return `The video at the top of this guide is our sample “${title}”. [Read its story](${link('/index.md')}) or [watch it](${link(`/videos/${hero.film}.mp4`)}).\n\n`;
}

/** A guide as Markdown. `next.config.ts` sends `/guides/<slug>.md` here. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = written.findIndex((each) => each.slug === slug);
  const guide = written[index]!;
  const next = written[(index + 1) % written.length]!;

  return markdownResponse(`# ${guide.title}

> ${guide.summary}

${describeHero(guide.hero)}${toMarkdown(createElement(articles[slug]!))}

---

- Next guide: [${next.title}](${link(`/guides/${next.slug}.md`)})
- [All guides](${link('/guides.md')})
- [Web version of this page](${link(`/guides/${slug}`)})
`, `/guides/${slug}`);
}
