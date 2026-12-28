import { EMAIL } from './contact';
import { toMarkdown } from './guides/toMarkdown';
import Privacy from './privacy/page';
import Refunds from './refunds/page';
import Terms from './terms/page';

const policies = { terms: Terms, refunds: Refunds, privacy: Privacy };

/** Written from the web pages, so that the two always say the same thing. */
export const policyMarkdown = Object.fromEntries(Object.entries(policies).map(([name, Policy]) => {
  const { title, updated, children } = Policy().props;
  return [name, `# ${title}

Last changed ${updated}

${toMarkdown(children)}

## Questions?

Email ${EMAIL}.
`];
}));
