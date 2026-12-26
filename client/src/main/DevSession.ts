import { readFileSync } from 'node:fs';
import replaceFile from './replaceFile';

interface OpenShot {
  folder: string | null;
  shotId: string | null;
}

export default class DevSession {
  constructor(private readonly path: string, private readonly devServerId: number) {}

  save({ folder, shotId }: OpenShot): void {
    replaceFile(this.path, JSON.stringify({ devServerId: this.devServerId, folder, shotId }));
  }

  restore(): OpenShot | null {
    try {
      const session = JSON.parse(readFileSync(this.path, 'utf8')) as OpenShot & { devServerId: number };
      return session.devServerId === this.devServerId ? session : null;
    } catch {
      return null;
    }
  }
}
