interface ByteRange {
  start: number;
  /** The last byte, which is included. */
  end: number;
}

/** The part of a file that a browser asks for, or null when it wants everything. */
export default function byteRange(request: Request, size: number): ByteRange | null {
  const [, first, last] = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') ?? '') ?? [];
  if (!first && !last) return null;
  // Without a first byte, the number is how many to send from the end.
  const start = first ? Number(first) : Math.max(0, size - Number(last));
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
  return start <= end ? { start, end } : null;
}
