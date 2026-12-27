import { link } from '../markdown';
import { articles } from './articles';
import { guideGroups } from './guides';

/** Every written guide as a Markdown list, under a heading for each group. */
export function guideList(headingStart = '') {
  return guideGroups
    .map(({ title, guides }) => ({ title, written: guides.filter(({ slug }) => articles[slug]) }))
    .filter(({ written }) => written.length > 0)
    .map(({ title, written }) => `## ${headingStart}${title}

${written.map((guide) => `- [${guide.title}](${link(`/guides/${guide.slug}.md`)}): ${guide.about}`).join('\n')}`)
    .join('\n\n');
}
