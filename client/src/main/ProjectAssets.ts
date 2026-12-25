import { net, protocol } from 'electron';
import { realpath } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const SCHEME = 'tsmaker';

export default class ProjectAssets {
  private readonly folders: string[] = [];

  static registerScheme(): void {
    protocol.registerSchemesAsPrivileged([{
      scheme: SCHEME,
      privileges: {
        standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true,
      },
    }]);
  }

  serve(): void {
    protocol.handle(SCHEME, async ({ url }) => {
      const { hostname, pathname } = new URL(url);
      const folder = this.folders[Number(hostname.replace('project-', ''))];
      if (!folder) return new Response(null, { status: 404 });
      try {
        const root = await realpath(folder);
        const path = await realpath(join(root, decodeURIComponent(pathname)));
        if (!path.startsWith(root + sep)) return new Response(null, { status: 403 });
        const file = await net.fetch(pathToFileURL(path).href);
        return new Response(file.body, {
          headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' },
        });
      } catch {
        return new Response(null, { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
      }
    });
  }

  urlFor(folder: string): string {
    if (!this.folders.includes(folder)) this.folders.push(folder);
    return `${SCHEME}://project-${this.folders.indexOf(folder)}/`;
  }
}
