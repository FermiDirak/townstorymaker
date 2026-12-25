import { existsSync, readFileSync, writeFileSync } from 'node:fs';

interface OpenShot {
  folder: string | null;
  shotId: string | null;
}

export default class DevSession {
  constructor(private readonly path: string, private readonly devServerId: number) {}

  save({ folder, shotId }: OpenShot): void {
    writeFileSync(this.path, JSON.stringify({ devServerId: this.devServerId, folder, shotId }));
  }

  restore(): OpenShot | null {
    if (!existsSync(this.path)) return null;
    const session = JSON.parse(readFileSync(this.path, 'utf8')) as OpenShot & { devServerId: number };
    return session.devServerId === this.devServerId ? session : null;
  }
}
