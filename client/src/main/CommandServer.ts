import {
  chmodSync, mkdirSync, rmSync,
} from 'node:fs';
import { createServer, type Socket } from 'node:net';
import errorMessage from '../../../shared/errorMessage';
import {
  socketPath, studioHome, type AppMessage, type AppRequest,
} from '../../../shared/protocol';

export type RequestHandler = (
  request: AppRequest, onProgress: (line: string) => void,
) => Promise<{ lines: string[]; isSuccess: boolean }>;

export default class CommandServer {
  private readonly server = createServer((socket) => this.accept(socket));

  constructor(private readonly handle: RequestHandler) {}

  listen(): void {
    const path = socketPath();
    if (process.platform !== 'win32') {
      mkdirSync(studioHome(), { recursive: true });
      chmodSync(studioHome(), 0o700);
      rmSync(path, { force: true });
    }
    this.server.on('error', (error) => console.error(`Can't listen for the tsmaker command: ${error.message}`));
    this.server.listen(path);
  }

  close(): void {
    this.server.close();
  }

  private accept(socket: Socket): void {
    let received = '';
    const send = (message: AppMessage) => {
      if (socket.writable) socket.write(`${JSON.stringify(message)}\n`);
    };
    socket.setEncoding('utf8');
    socket.on('error', () => socket.destroy());
    socket.on('data', (text: string) => {
      received += text;
      const end = received.indexOf('\n');
      if (end === -1) return;
      const line = received.slice(0, end);
      received = '';
      void this.respond(line, send).finally(() => socket.end());
    });
  }

  private async respond(line: string, send: (message: AppMessage) => void): Promise<void> {
    try {
      const request = JSON.parse(line) as AppRequest;
      const result = await this.handle(request, (progress) => send({ type: 'progress', line: progress }));
      send({ type: 'result', ...result });
    } catch (error) {
      send({ type: 'error', message: errorMessage(error) });
    }
  }
}
