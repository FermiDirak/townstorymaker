export interface ScriptWord {
  text: string;
  spoken: string;
  paragraphIndex: number;
}

export function splitWords(text: string): string[] {
  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word));
}

export function spokenForm(word: string): string {
  return word
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
}

function plainText(markdown: string): string {
  return markdown.replace(/[*_]+/g, '').replace(/\s+/g, ' ').trim();
}

export default class Script {
  readonly words: ScriptWord[];

  private constructor(readonly title: string | null, readonly paragraphs: string[]) {
    this.words = paragraphs.flatMap((paragraph, paragraphIndex) => (
      splitWords(paragraph).map((text) => ({ text, spoken: spokenForm(text), paragraphIndex }))
    ));
  }

  static parse(markdown: string): Script {
    const withoutComments = markdown.replace(/<!--[\s\S]*?-->/g, '');
    const title = /^#\s+(.+)$/m.exec(withoutComments)?.[1].trim() ?? null;
    const paragraphs = withoutComments
      .replace(/^#.*$/gm, '')
      .split(/\n\s*\n/)
      .map(plainText)
      .filter((paragraph) => splitWords(paragraph).length > 0);
    return new Script(title, paragraphs);
  }
}
