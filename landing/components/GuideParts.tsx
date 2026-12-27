import type { ReactNode } from 'react';
import Clip from './Clip';
import CopyButton from './CopyButton';

/** Something to paste into an AI app. Line breaks in `text` are kept. */
export function Prompt({ text }: { text: string }) {
  return (
    <div className="prompt">
      <p>{text}</p>
      <CopyButton text={text} />
    </div>
  );
}

export function Tip({ children }: { children: ReactNode }) {
  return <div className="tip">{children}</div>;
}

export function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section className="step">
      <h2><span className="step-number">{number}</span>{title}</h2>
      {children}
    </section>
  );
}

interface ChatMessage {
  from: 'you' | 'ai';
  text: string;
}

/** An example conversation. */
export function Chat({ label = 'Example chat', messages }: { label?: string; messages: ChatMessage[] }) {
  return (
    <figure className="chat">
      <figcaption>{label}</figcaption>
      {messages.map(({ from, text }) => (
        <p key={text} className={`bubble bubble-${from}`}>
          <span className="hidden">{from === 'you' ? 'You: ' : 'AI: '}</span>
          {text}
        </p>
      ))}
    </figure>
  );
}

interface Scene {
  clip: string;
  alt: string;
  title: string;
  text: string;
}

/** Clips in a row, each with a caption. Phones swipe through them. */
export function Scenes({ scenes }: { scenes: Scene[] }) {
  return (
    // Focusable, so that a keyboard can scroll it.
    <ol className="scenes" tabIndex={0} aria-label="Scenes">
      {scenes.map(({ clip, alt, title, text }) => (
        <li key={clip}>
          <Clip name={clip} alt={alt} />
          <strong>{title}</strong>
          <span>{text}</span>
        </li>
      ))}
    </ol>
  );
}

/** Something only the web page needs, such as “tap one”. Its Markdown version leaves it out. */
export function WebOnly({ children }: { children: ReactNode }) {
  return children;
}

/** Words that stand in for something the Markdown version can't show. The web page leaves them out. */
export function MarkdownOnly(_: { children: ReactNode }) {
  return null;
}

/** The pages behind a guide's facts, tucked away. */
export function Sources({ checked, links }: { checked: string; links: [name: string, url: string][] }) {
  return (
    <details className="sources">
      <summary>Where we checked this ({checked})</summary>
      <ul>{links.map(([name, url]) => <li key={url}><a href={url}>{name}</a></li>)}</ul>
    </details>
  );
}
