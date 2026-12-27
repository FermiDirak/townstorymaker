import Image from 'next/image';
import Link from 'next/link';
import Clip from '../../../components/Clip';
import { Prompt, Sources } from '../../../components/GuideParts';
import styles from './MakeASeries.module.css';

interface Episode {
  law: string;
  problem: string;
  meanwhile: string;
  /** The kind of twist, then the twist. */
  kind: string;
  twist: string;
  picture: string;
  alt: string;
  width: number;
  height: number;
  /** How many checkers the Mayor has left. */
  checkers: number;
}

const episodes: Episode[] = [
  {
    law: 'In this town, it’s illegal to whistle.',
    problem: 'The baker whistles every time he says “sourdough.”',
    meanwhile: 'The Mayor can’t help. He’s playing checkers.',
    kind: 'A warning',
    twist: 'Whistling calls Grandma’s dog. He’s bigger than the bakery.',
    picture: 'panic-baker',
    alt: 'The baker, wide-eyed and panicking',
    width: 500,
    height: 500,
    checkers: 5,
  },
  {
    law: 'In this town, you wear a sweater all summer.',
    problem: 'The lifeguard has sunk twice.',
    meanwhile: 'The Mayor is sweating over his checkers.',
    kind: 'Someone was lonely',
    twist: 'Grandma knitted 214 sweaters. Nobody ever came to pick one up.',
    picture: 'cast-lifeguard',
    alt: 'The lifeguard waves both arms, bundled up in red with a float around her waist',
    width: 480,
    height: 720,
    checkers: 3,
  },
  {
    law: 'In this town, it’s illegal to own a ladder.',
    problem: 'My kite is on Grandma’s roof. I can hear splashing.',
    meanwhile: 'The Mayor is down to his last checker.',
    kind: 'A cover-up',
    twist: 'Grandma has a hot tub up there.',
    picture: 'angle-high',
    alt: 'A worried kid in the street, seen from high above',
    width: 540,
    height: 960,
    checkers: 1,
  },
];

const ideasPrompt = `Here’s my “In this town” story:
[PASTE YOUR STORY]

Give me five ideas for the next episode. Same town, same people. For each one:
1. A new law that isn’t like the old one.
2. Who it’s worst for. Not the same person as last time.
3. The secret reason for the law. Use a different kind of twist.
4. One small joke from my story that comes back.

It has to make sense to someone who never saw the first one. Don’t write the script yet.`;

const movePrompt = `This is the next episode of my series. The last one is in this folder:
[PASTE THE OLD FOLDER]

Read AGENTS.md in this project first. Then read the old script.md and direction.md, and copy the old assets folder into this project, with anything it needs to work. Don’t change anything in the old folder.

Use the same people and places. Tell me who made it over, then wait for my new story.`;

const BOARD_SIZE = 6;
const squares = Array.from({ length: BOARD_SIZE ** 2 / 2 }, (_, index) => {
  const row = Math.floor(index / (BOARD_SIZE / 2));
  return { x: (index % (BOARD_SIZE / 2)) * 2 + ((row + 1) % 2), y: row };
});

/** The game in the background: green for the Mayor, and purple for whoever is beating him. */
function Checkers({ left }: { left: number }) {
  return (
    <svg className={styles.board} viewBox={`0 0 ${BOARD_SIZE} ${BOARD_SIZE}`} role="img" aria-label={`A checkers board with 6 purple checkers and ${left} green`}>
      <rect width={BOARD_SIZE} height={BOARD_SIZE} fill="var(--paper)" />
      {squares.map(({ x, y }, index) => {
        const isGreen = index < left;
        const isPurple = index >= squares.length - 6;
        return (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width="1" height="1" fill="var(--ink)" />
            {(isGreen || isPurple) && <circle cx={x + 0.5} cy={y + 0.5} r="0.36" fill={isGreen ? '#35a565' : '#b07be0'} />}
          </g>
        );
      })}
    </svg>
  );
}

export default function MakeASeries() {
  return (
    <>
      <p className="lead">You built a whole town for one video. Go back. Somebody else has a problem.</p>
      <div className={styles.swap}>
        <div>
          <h2>Keep</h2>
          <ul>
            <li>The town</li>
            <li>The people</li>
            <li>One running joke</li>
          </ul>
        </div>
        <div className={styles.change}>
          <h2>Change</h2>
          <ul>
            <li>The law</li>
            <li>Who it ruins</li>
            <li>The kind of twist</li>
          </ul>
        </div>
      </div>
      <p>Only change the law, and it’s the same video in a different hat.</p>

      <h2>One town, three bad laws</h2>
      <p>They share a secret. See if you can spot it.</p>
      <ol className={styles.episodes}>
        {episodes.map(({ law, problem, meanwhile, kind, twist, picture, alt, width, height, checkers }, index) => (
          <li key={law}>
            <Image src={`/guides/pics/${picture}.jpg`} alt={alt} width={width} height={height} sizes="(max-width: 600px) 92vw, 230px" />
            <div className={styles.words}>
              <span className={styles.number}>Episode {index + 1}</span>
              <h3>{law}</h3>
              <p>{problem}</p>
              <div className={styles.meanwhile}>
                <Checkers left={checkers} />
                <p>{meanwhile}</p>
              </div>
              <p><strong>{kind}:</strong> {twist}</p>
            </div>
          </li>
        ))}
      </ol>
      <details className={styles.secret}>
        <summary>So who’s making these laws?</summary>
        <div>
          <p>Grandma. She’s purple. Whoever wins at checkers picks the next law, and the Mayor has never won.</p>
          <p className={styles.finale}>Episode 4: In this town, checkers is illegal.</p>
          <p>He finally won.</p>
        </div>
      </details>

      <h2>Pretend nobody saw episode one</h2>
      <p>Because somebody didn’t. Don’t make them do homework.</p>
      <div className={styles.fix}>
        <p><span className="hidden">Before: </span><del>Remember Grandma’s dog? He’s back.</del></p>
        <p><span className="hidden">After: </span><strong>Grandma’s dog is bigger than the bakery. Today, he got out.</strong></p>
      </div>
      <p>Every episode gets its own law, problem and <Link href="/guides/twist-ending">twist</Link>. The shared secret is a bonus. Miss the checkers, and the hot tub still works.</p>

      <h2>Get five next episodes</h2>
      <p>Paste this into any AI chat, with your first story.</p>
      <Prompt text={ideasPrompt} />

      <h2>Your town won’t pack itself</h2>
      <Clip name="built" alt="Houses and trees pop up along an empty street while a robot watches" isWide />
      <p>In our app, a new project doesn’t bring your old people along. Your agent can move them:</p>
      <ol>
        <li>Open episode one. In <strong>Instructions</strong>, open <strong>Write the script</strong> and copy the path under <strong>Your project’s folder</strong>.</li>
        <li>Choose <strong>File</strong>, then <strong>New Project…</strong> Name it, then click <strong>Create</strong>.</li>
        <li>Open the new project in <Link href="/guides/first-coding-agent">your agent</Link> and send this:</li>
      </ol>
      <Prompt text={movePrompt} />
      <p>If it asks to read the old folder, say yes. Then check the <strong>Assets</strong> tab. Everyone should be there. They’re copies, so a new hat in episode two won’t change episode one.</p>

      <h2>Line them up</h2>
      <p>On YouTube, anyone can put Shorts in a playlist. TikTok has playlists too, but not every account gets them. <Link href="/guides/post-your-video">Here’s how to post.</Link></p>

      <Sources
        checked="December 2026"
        links={[
          ['YouTube’s playlist help', 'https://support.google.com/youtube/answer/57792'],
          ['TikTok’s playlist help', 'https://support.tiktok.com/en/using-tiktok/creating-videos/creator-playlist'],
        ]}
      />
    </>
  );
}
