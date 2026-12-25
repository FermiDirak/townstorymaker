export default function readableName(name: string): string {
  const words = name
    .replace(/^.*\//, '')
    .replace(/^(add|build|create|make)(?=[A-Z])/, '')
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .split(/[-_\s]+/)
    .join(' ')
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
