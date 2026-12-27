import type { ReactNode } from 'react';
import Link from 'next/link';
import Clip from '../../../components/Clip';
import { MarkdownOnly, Prompt, WebOnly } from '../../../components/GuideParts';
import styles from './ScriptTemplate.module.css';

const template = `1. In this town, it’s illegal to [SOMETHING NORMAL].
2. So everyone has to [SOMETHING SILLY].
3. It’s worst for me, because [MY PROBLEM].
4. Every day, [SOMEONE] does [SOMETHING ODD]. Nobody asks why.
5. Then one day, I [BROKE THE LAW].
6. [SOMEONE IMPORTANT] saw, and [IT GOT WORSE].
7. The law was really there because [THE SECRET REASON].
8. So I [FIXED IT, THANKS TO MY PROBLEM].
9. Now, in this town, [WHAT’S DIFFERENT].
10. And I [A JOKE ABOUT LINE 3].`;

const aiPrompt = `Help me write a funny “In this town” story of about 120 words. Ask me one question at a time, and wait for my answer. If I’m stuck, give me three silly choices.

Go in this order: the law, how people live with it, my problem, an odd clue, how I break the law, how it gets worse, the secret reason for the law, how my problem helps me fix it, what’s different now, and a last joke.

Use my words. Keep sentences short. Don’t add a moral. At the end, show me the whole story.`;

/** The town clock, stuck at 2:59 or finally at 3:00. */
function Clock({ isFixed = false }: { isFixed?: boolean }) {
  return (
    <svg className={styles.clock} viewBox="0 0 100 100" role="img" aria-label={isFixed ? 'The town clock says 3:00' : 'The town clock says 2:59'}>
      <circle cx="50" cy="50" r="45" fill="var(--paper)" stroke="var(--ink)" strokeWidth="7" />
      {Array.from({ length: 12 }, (_, hour) => (
        <line key={hour} x1="50" y1="12" x2="50" y2={hour % 3 ? 16 : 20} stroke="var(--ink)" strokeWidth="3" transform={`rotate(${hour * 30} 50 50)`} />
      ))}
      <line x1="50" y1="50" x2="50" y2="29" stroke="var(--ink)" strokeWidth="7" strokeLinecap="round" transform={`rotate(${isFixed ? 90 : 89.5} 50 50)`} />
      <line x1="50" y1="50" x2="50" y2="19" stroke="var(--red)" strokeWidth="5" strokeLinecap="round" transform={`rotate(${isFixed ? 0 : 354} 50 50)`} />
      <circle cx="50" cy="50" r="5" fill="var(--ink)" />
    </svg>
  );
}

const story: { part: string; line: ReactNode; extra?: ReactNode }[] = [
  { part: 'The law', line: 'In this town, it’s illegal to fix the clock.' },
  { part: 'Life with it', line: 'It stopped at 2:59. School ends at 3:00.', extra: <Clock /> },
  { part: 'My problem', line: <>I’ve been in <mark className={styles.math}>math for nine years</mark>. I’m in third grade. I have a <mark className={styles.mustache}>mustache</mark>.</> },
  { part: 'The clue', line: <>Every day, the Mayor takes a <mark className={styles.sandwich}>sandwich</mark> to the train station. Nobody asks why.</> },
  { part: 'I break it', line: 'Then one day, I got a ladder. I pushed the big hand. Clonk.', extra: <Clock isFixed /> },
  { part: 'It gets worse', line: 'Everyone cheered. The Mayor didn’t. He ran.' },
  { part: 'The twist', line: <>His daughter was on the platform, with a suitcase and nine years of <mark className={styles.sandwich}>sandwiches</mark>. “Her train leaves at three,” he said. “I wasn’t ready.”</> },
  { part: 'I fix it', line: <>I’ve had <mark className={styles.math}>nine years of math</mark>. I can read any train schedule. “There’s a train back,” I said. “Friday at six.”</> },
  { part: 'Now', line: <>Now the clock works. Every Friday, the Mayor brings two <mark className={styles.sandwich}>sandwiches</mark>.</> },
  { part: 'The joke', line: <>And I start fourth grade on Monday. I have to <mark className={styles.mustache}>shave</mark> first.</> },
];

const fixes = [
  {
    clip: 'my-house',
    alt: 'A boy stands outside a purple house, looking annoyed',
    title: 'Chop it up',
    before: 'Everything I need, including my own house, is on the left.',
    after: 'The school is on the left. So is the hospital. So is my house.',
    note: 'Aim for five to seven words. That was typical in eight popular stories we measured.',
  },
  {
    clip: 'mayor-window',
    alt: 'The Mayor watches the rain from his window',
    title: 'Make it something you can see',
    before: 'The Mayor is very strict.',
    after: 'He stands at his window every time it rains, and he counts us.',
  },
  {
    clip: 'moved',
    alt: 'A boy with a long beard finds a sign that says we moved',
    title: 'Cut the lesson',
    before: 'That day, I learned what family means.',
    after: 'My family had moved. One door to the left.',
  },
];

export default function ScriptTemplate() {
  return (
    <>
      <p className="lead">Ten lines. Copy them, then replace everything in [BRACKETS] with something stupid.</p>
      <Prompt text={template} />
      <p><strong>Do line 1, then skip to line 7.</strong> Once you know the secret, the rest is easier. No law yet? <Link href="/guides/story-ideas">Take one of our 50.</Link></p>

      <h2>Here it is, filled in</h2>
      <div className={styles.story}>
        <ol>
          {story.map(({ part, line, extra }, index) => (
            <li key={part}>
              <span className={styles.part}><WebOnly>{index + 1}. </WebOnly>{part}</span>
              <div className={styles.row}>
                <p className={styles.line}>{line}</p>
                {extra}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p><strong><WebOnly>Follow the colors.</WebOnly><MarkdownOnly>Follow the bold words.</MarkdownOnly></strong> The sandwich, the math and the mustache all look like throwaway jokes. Then they come back. Do that with yours.</p>
      <p>Two lines matter most: <Link href="/guides/first-line">the first one</Link> and <Link href="/guides/twist-ending">the twist</Link>.</p>

      <h2>Rather be asked?</h2>
      <p>Paste this into any AI chat. It asks, you answer, and the jokes stay yours.</p>
      <Prompt text={aiPrompt} />

      <h2>If it feels flat</h2>
      <p>Read it out loud. Then try these. The good versions are from our own videos.</p>
      {fixes.map(({ clip, alt, title, before, after, note }) => (
        <section key={clip} className={styles.fix}>
          <Clip name={clip} alt={alt} />
          <div>
            <h3>{title}</h3>
            <p><span className="hidden">Before: </span><del>{before}</del></p>
            <p className={styles.after}><span className="hidden">After: </span>{after}</p>
            {note && <p>{note}</p>}
          </div>
        </section>
      ))}
      <p><strong>Want it longer?</strong> Before line 8, let two other people try to fix it. They should fail badly.</p>
    </>
  );
}
