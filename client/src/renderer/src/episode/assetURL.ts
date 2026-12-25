export default function assetURL(projectURL: string, path: string): string {
  return projectURL + path.split('/').map(encodeURIComponent).join('/');
}
