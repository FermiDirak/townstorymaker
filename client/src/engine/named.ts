export default function named<T>(kind: string, options: Record<string, T>, name: string): T {
  if (Object.hasOwn(options, name)) return options[name];
  throw new Error(`Unknown ${kind} "${name}". Available: ${Object.keys(options).join(', ')}`);
}
