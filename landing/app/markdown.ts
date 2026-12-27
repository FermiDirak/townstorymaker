const siteURL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

/** The full address of a page or file on this site. */
export const link = (path: string) => new URL(path, siteURL).href;

/** Sends the Markdown version of the web page at `path`. */
export function markdownResponse(markdown: string, path: string) {
  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      // Search engines should list the web page, not this copy.
      Link: `<${link(path)}>; rel="canonical", <${link('/llms.txt')}>; rel="describedby"`,
    },
  });
}
