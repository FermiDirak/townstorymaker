import { link } from '../markdown';

export const dynamic = 'force-static';

const rules = `# AI agents are welcome. Start with the map of the site: ${link('/llms.txt')}

User-agent: *
Allow: /

Sitemap: ${link('/sitemap.xml')}
`;

export function GET() {
  return new Response(rules, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
