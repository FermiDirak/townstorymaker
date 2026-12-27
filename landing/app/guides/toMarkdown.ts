import Image from 'next/image';
import Link from 'next/link';
import { Fragment, isValidElement, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import Clip from '../../components/Clip';
import CopyButton from '../../components/CopyButton';
import { Chat, MarkdownOnly, Sources, Step, Tip, WebOnly } from '../../components/GuideParts';
import { link } from '../markdown';

interface Block {
  kind: 'heading' | 'text' | 'item' | 'picture' | 'code' | 'copy';
  text: string;
  /** An item's number, if its list sets one. */
  value?: number;
  /** Starts a new list, even right after another one. */
  isFirst?: boolean;
  /** A picture with a caption. It's only a list item beside others. */
  isCard?: boolean;
}

interface Inline {
  kind: 'inline';
  text: string;
  isElement: boolean;
}

type Piece = Block | Inline;

const blockTags = new Set(['article', 'dd', 'details', 'div', 'dl', 'dt', 'fieldset', 'figcaption', 'figure', 'label', 'legend', 'li', 'ol', 'p', 'section', 'summary', 'ul']);

/** Joins two bits of text that the web page sets apart with styling alone. */
function joinApart(left: string, right: string) {
  if (!left || !right) return left + right;
  const isUnfinished = /[\p{L}\p{N}]$/u.test(left.replace(/[*~]+$/, ''));
  return `${left}${isUnfinished ? '.' : ''} ${right}`;
}

/** True where styling, not a space, separates two neighbors. */
function isApart(left: string, right: string) {
  return /[\p{L}\p{N}.!?”)\]]$/u.test(left.replace(/[*~]+$/, '')) && /^[\p{L}\p{N}“([]/u.test(right.replace(/^[*~]+/, ''));
}

function joinInline(pieces: Inline[]) {
  let text = '';
  let wasElement = false;
  for (const piece of pieces) {
    const needsGap = (wasElement || piece.isElement) && isApart(text, piece.text);
    text = needsGap ? joinApart(text, piece.text) : text + piece.text;
    wasElement = piece.isElement;
  }
  return text.replace(/\s+/g, ' ');
}

/** Pages link to each other's Markdown versions. Links within a page are left out. */
function markdownLink(text: string, href: string) {
  if (href.startsWith('#')) return text;
  if (!href.startsWith('/')) return `[${text}](${href})`;
  const [path] = href.split('#');
  return `[${text}](${link(path === '/' ? '/index.md' : `${path}.md`)})`;
}

/** Many agents drop images along with their alt text, so what's in them is written out. */
export function picture(alt: string, src?: string, kind = 'Picture') {
  const description = `${kind}: ${alt.replace(/\.$/, '')}.`;
  return src ? `${description} [Open the picture](${link(src)})` : description;
}

export const clip = (name: string, alt: string) => picture(alt, `/guides/clips/${name}.jpg`, 'Silent clip');

const inline = (text: string): Inline => ({ kind: 'inline', text, isElement: true });
const wrap = (mark: string, text: string) => (text ? inline(`${mark}${text}${mark}`) : inline(''));
const label = (text: string) => `**${text}${/[.!?…]$/.test(text) ? '' : ':'}**`;
const textOf = (node: ReactNode) => joinInline(toPieces(node).map((piece) => (piece.kind === 'inline' ? piece : inline(piece.text)))).trim();

/** Puts a section's heading above its picture or tag line. */
function headingFirst(blocks: Block[]) {
  const headings = blocks.filter(({ kind }) => kind === 'heading');
  return headings.length === 1 ? [headings[0]!, ...blocks.filter((block) => block !== headings[0])] : blocks;
}

/** One line for a list, with any picture last. */
function toItem(blocks: Block[], value?: number): Block {
  const words = blocks.filter(({ kind }) => kind !== 'picture').map(({ text }) => text).reduce(joinApart, '');
  const pictures = blocks.filter(({ kind }) => kind === 'picture').map(({ text }) => (!words || words.endsWith(':**') ? text : `(${text})`));
  return { kind: 'item', text: [words, ...pictures].filter(Boolean).join(' '), value };
}

function fromList(blocks: Block[], isNumbered: boolean): Block[] {
  let number = 0;
  return blocks.map((block, index) => {
    if (block.kind !== 'item') return block;
    number = block.value ?? number + 1;
    return { kind: 'item', text: block.text, value: isNumbered ? number : undefined, isFirst: index === 0 };
  });
}

/** Names with values, such as a receipt. A note inside a name goes after its value. */
function fromDefinitions(node: ReactNode): Block[] {
  const items: Block[] = [];
  let name = '';
  let note = '';
  const visit = (child: ReactNode): void => {
    if (Array.isArray(child)) return child.forEach(visit);
    if (!isValidElement<{ children?: ReactNode }>(child)) return undefined;
    const { type, props: { children } } = child;
    if (type === 'dt') {
      const parts = [children].flat();
      const isNote = (part: ReactNode) => isValidElement(part) && part.type === 'span';
      name = textOf(parts.filter((part) => !isNote(part)));
      note = textOf(parts.filter(isNote));
    } else if (type === 'dd') {
      items.push({ kind: 'item', text: joinApart(`${name}: ${textOf(children)}`, note) });
    } else {
      visit(children);
    }
    return undefined;
  };
  visit(node);
  return items;
}

function fromTag(tag: string, props: Record<string, unknown> & { children?: ReactNode }): Piece[] {
  const { children, role, 'aria-label': ariaLabel } = props;
  if (props['aria-hidden'] || tag === 'nav' || tag === 'input') return [];
  if (role === 'img' && typeof ariaLabel === 'string') {
    return tag === 'span' || tag === 'i' ? [inline(`[${ariaLabel}]`)] : [{ kind: 'picture', text: picture(ariaLabel) }];
  }
  if (/^h[2-4]$/.test(tag)) return [{ kind: 'heading', text: `${'#'.repeat(Number(tag[1]))} ${textOf(children)}` }];
  if (tag === 'a') return [inline(markdownLink(textOf(children), String(props.href)))];
  if (tag === 'strong' || tag === 'b' || tag === 'mark') return [wrap('**', textOf(children))];
  if (tag === 'em') return [wrap('*', textOf(children))];
  if (tag === 'del') return [wrap('~~', textOf(children))];
  if (tag === 'dl') return fromDefinitions(children);
  if (!blockTags.has(tag)) {
    // Keeps the spaces at its ends, which `textOf` trims.
    const pieces = toPieces(children);
    return pieces.every(({ kind }) => kind === 'inline')
      ? [inline(joinInline(pieces as Inline[]))]
      : pieces;
  }

  const blocks = headingFirst(toBlocks(children));
  const hasHeading = blocks.some(({ kind }) => kind === 'heading');
  if (tag === 'ul' || tag === 'ol') return hasHeading ? blocks : fromList(blocks, tag === 'ol');
  if (tag === 'label' || tag === 'li') return hasHeading || !blocks.length ? blocks : [toItem(blocks, props.value as number | undefined)];
  if (tag === 'section' && typeof ariaLabel === 'string' && !hasHeading) return [{ kind: 'heading', text: `### ${ariaLabel}` }, ...blocks];
  if (tag === 'figcaption' || tag === 'legend') return [{ kind: 'text', text: label(textOf(children)) }];
  if (tag === 'figure') return [toItem(blocks)];
  // A picture with a caption.
  if (tag === 'div' && blocks.length === 2 && blocks.some(({ kind }) => kind === 'picture') && blocks.some(({ kind }) => kind === 'text')) return [{ ...toItem(blocks), isCard: true }];
  return blocks;
}

function toPieces(node: ReactNode): Piece[] {
  if (node == null || typeof node === 'boolean') return [];
  if (typeof node === 'string' || typeof node === 'number') return [{ kind: 'inline', text: String(node), isElement: false }];
  if (Array.isArray(node)) return node.flatMap(toPieces);
  if (!isValidElement(node)) return [];

  const { type } = node;
  const props = node.props as never;
  if (type === Fragment || type === MarkdownOnly) return toPieces((props as { children?: ReactNode }).children);
  if (type === WebOnly) return [];
  if (type === CopyButton) return [{ kind: 'copy', text: (props as ComponentProps<typeof CopyButton>).text }];
  if (type === Clip) {
    const { name, alt } = props as ComponentProps<typeof Clip>;
    return [{ kind: 'picture', text: clip(name, alt) }];
  }
  if (type === Image) {
    const { src, alt } = props as ComponentProps<typeof Image>;
    if (!alt) return [];
    const file = typeof src === 'string' ? src : 'default' in src ? src.default.src : src.src;
    return [{ kind: 'picture', text: picture(alt, file) }];
  }
  if (type === Link) {
    const { href, children } = props as ComponentProps<typeof Link>;
    return [inline(markdownLink(textOf(children), String(href)))];
  }
  if (type === Step) {
    const { number, title, children } = props as ComponentProps<typeof Step>;
    return [{ kind: 'heading', text: `## ${number}. ${title}` }, ...toBlocks(children)];
  }
  if (type === Tip) return [{ kind: 'text', text: print(toBlocks((props as ComponentProps<typeof Tip>).children)).replace(/^/gm, '> ').replace(/ $/gm, '') }];
  if (type === Chat) {
    const { label: title = 'Example chat', messages } = props as ComponentProps<typeof Chat>;
    return [
      { kind: 'text', text: label(title) },
      ...messages.map(({ from, text }): Block => ({ kind: 'item', text: `${from === 'you' ? 'You' : 'AI'}: ${text}` })),
    ];
  }
  if (type === Sources) {
    const { checked, links } = props as ComponentProps<typeof Sources>;
    return [
      { kind: 'heading', text: '## Sources' },
      { kind: 'text', text: `Where we checked this (${checked}):` },
      ...links.map(([name, url]): Block => ({ kind: 'item', text: `[${name}](${url})` })),
    ];
  }
  if (typeof type === 'function') return toPieces((type as (props: unknown) => ReactNode)(props));
  return typeof type === 'string' ? fromTag(type, props) : [];
}

function toBlocks(node: ReactNode): Block[] {
  const blocks: Block[] = [];
  let run: Inline[] = [];
  const flush = () => {
    const text = joinInline(run).trim();
    if (text) blocks.push({ kind: 'text', text });
    run = [];
  };
  for (const piece of toPieces(node)) {
    if (piece.kind === 'inline') {
      run.push(piece);
      continue;
    }
    flush();
    if (piece.kind !== 'copy') {
      blocks.push(piece);
    } else if (blocks.at(-1)?.text === piece.text.replace(/\s+/g, ' ').trim()) {
      // Text with its own Copy button is a prompt. Other Copy buttons repeat what's already there.
      blocks[blocks.length - 1] = { kind: 'code', text: `\`\`\`text\n${piece.text}\n\`\`\`` };
    }
  }
  flush();
  return blocks;
}

function print(blocks: Block[]) {
  const isItem = (index: number) => blocks[index]?.kind === 'item';
  return blocks.map(({ kind, text, value, isFirst, isCard }, index) => {
    const gap = index === 0 ? '' : kind === 'item' && isItem(index - 1) && !isFirst ? '\n' : '\n\n';
    const isListed = kind === 'item' && (!isCard || isItem(index - 1) || isItem(index + 1));
    return gap + (isListed ? `${value ? `${value}.` : '-'} ${text}` : text);
  }).join('');
}

/** Writes a guide's page as Markdown, so that the two always say the same thing. */
export function toMarkdown(page: ReactElement) {
  return print(toBlocks(page));
}
