import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Clip from '../../../components/Clip';
import { Prompt, Sources, WebOnly } from '../../../components/GuideParts';
import styles from './NoViews.module.css';

interface Shape {
  id: string;
  name: string;
  /** The line, from 0 to 300 across and 0 (everyone's watching) to 120 (nobody is) down. */
  path: string;
  /** Where the line falls, from left to right. Leave it out if it doesn't. */
  drop?: [from: number, to: number];
  alt: string;
  face: string;
  /** What was playing right then. */
  heard: string;
  fix: ReactNode;
  message?: string;
}

const shapes: Shape[] = [
  {
    id: 'cliff',
    name: 'The cliff',
    path: 'M0 8 C8 10 13 14 20 26 C30 48 32 82 48 90 C100 98 200 103 300 108',
    drop: [10, 50],
    alt: 'The line falls off a cliff in the first seconds, then stays low',
    face: 'happy',
    heard: '“Hey guys! So, before I start…”',
    fix: <><strong>Start later.</strong> Delete everything before the law. Still a cliff? You need a <Link href="/guides/first-line">weirder first line</Link>.</>,
    message: 'Cut everything before “In this town”. Say the law right away, and show someone breaking it while I say it.',
  },
  {
    id: 'slide',
    name: 'The slide',
    path: 'M0 8 C40 12 70 14 100 21 C135 30 165 84 200 92 C235 98 270 100 300 103',
    drop: [114, 200],
    alt: 'The line starts high, slides down through the middle, then stays low',
    face: 'sleepy',
    heard: '“The fence was built by two brothers named Carl.”',
    fix: <><strong>Cut a scene.</strong> Sorry, Carls. If the story still makes sense without it, it goes.</>,
    message: 'People leave in the middle. Which lines could go without breaking the story? Show me first. Once I say yes, cut them and their shots.',
  },
  {
    id: 'exit',
    name: 'The early exit',
    path: 'M0 8 C80 14 160 20 222 27 C242 30 246 82 262 92 C275 99 288 101 300 103',
    drop: [222, 264],
    alt: 'The line stays high almost to the end, then drops just before the ending',
    face: 'shocked',
    heard: '“And that’s the story of our town. But then…”',
    fix: <><strong>Move the twist up.</strong> You said goodbye, so they left. They missed the <Link href="/guides/twist-ending">best part</Link>.</>,
    message: 'People leave right before the twist. Cut anything that sounds like a goodbye, and get to the twist sooner. Show me the new ending first.',
  },
  {
    id: 'flat',
    name: 'Flat, but no views',
    path: 'M0 8 C100 15 200 21 300 29',
    alt: 'The line stays high from start to end, with only a gentle slope',
    face: 'smug',
    heard: '“Wait, they liked it?”',
    fix: <><strong>Don’t touch it.</strong> The few people who came, stayed. Check that <a href="#locked">your door’s unlocked</a>, then <Link href="/guides/make-a-series">make another one</Link>.</>,
  },
];

const places = [
  { app: 'TikTok', steps: ['Profile', '☰', 'TikTok Studio', 'Analytics', 'Content', 'your video'], look: 'Retention rate' },
  { app: 'YouTube', steps: ['YouTube Studio app', 'Content', 'your video', 'Analytics', 'Engagement'], look: 'Audience retention', note: 'Takes a day or two to fill in.' },
  { app: 'Instagram', steps: ['Your reel', 'View insights'], look: 'Retention', note: 'Public accounts only.' },
];

/** A made-up retention graph. The small ones on the buttons have no words. */
function Graph({ shape: { path, drop, alt }, isSmall = false }: { shape: Shape; isSmall?: boolean }) {
  if (isSmall) {
    return (
      <svg viewBox="-6 -4 312 132" aria-hidden="true">
        <path className={styles.floor} d="M0 122H300" />
        <path className={styles.line} d={path} />
      </svg>
    );
  }
  return (
    <svg viewBox="-6 -26 312 176" role="img" aria-label={`Made-up graph. ${alt}.`}>
      {drop && <rect className={styles.drop} x={drop[0]} y={0} width={drop[1] - drop[0]} height={122} />}
      <path className={styles.floor} d="M0 122H300" />
      <path className={styles.line} d={path} />
      <text x={0} y={-10}>Still watching</text>
      <text x={0} y={143}>Start</text>
      <text x={300} y={143} textAnchor="end">End</text>
      {drop
        // Beside the drop, on whichever side has room.
        ? <text className={styles.here} x={drop[0] < 95 ? drop[1] + 8 : drop[0] - 8} y={76} textAnchor={drop[0] < 95 ? 'start' : 'end'}>They left here</text>
        : <text className={styles.here} x={150} y={76} textAnchor="middle">They stayed</text>}
    </svg>
  );
}

export default function NoViews() {
  return (
    <>
      <p className="lead">Eleven views. Four were you. One was your mom, by accident.</p>
      <p>Ouch. But the app drew you a graph of when people left. <a href="#find">Go find yours</a>, then match it.</p>

      <h2>Which one’s yours?</h2>
      <p>Every graph sinks a little. Look for the steepest bit.</p>
      <div className={styles.picker}>
        <WebOnly><fieldset>
          <legend className="hidden">Graph shapes</legend>
          {shapes.map((shape, index) => (
            <label key={shape.id} className={styles.shape}>
              <input type="radio" name="shape" value={shape.id} defaultChecked={index === 0} />
              <Graph shape={shape} isSmall />
              <span>{shape.name}</span>
            </label>
          ))}
        </fieldset></WebOnly>
        <div aria-live="polite">
          {shapes.map((shape) => (
            <section key={shape.id} className={`${styles.answer} ${styles[shape.id]}`} aria-label={shape.name}>
              <Graph shape={shape} />
              <div>
                <div className={styles.heard}>
                  <Image src={`/guides/pics/reaction-${shape.face}.jpg`} alt="" width={400} height={400} sizes="84px" />
                  <p><span className="hidden">What they heard: </span>{shape.heard}</p>
                </div>
                <p>{shape.fix}</p>
                {shape.message && <Prompt text={shape.message} />}
              </div>
            </section>
          ))}
        </div>
      </div>
      <p className={styles.small}>We made these graphs up. Yours will be wigglier.</p>
      <p>Send the message to the agent that built your video. Fix one thing, post the next one, and compare.</p>

      <h2 id="find" className={styles.target}>Where your graph is hiding</h2>
      <ul className={styles.places}>
        {places.map(({ app, steps, look, note }) => (
          <li key={app}>
            <h3>{app}</h3>
            <p>{steps.map((step, index) => <span key={step}>{index > 0 && ' › '}{step === '☰' ? <span role="img" aria-label="menu">☰</span> : step}</span>)}</p>
            <p>Look for <mark>{look}</mark></p>
            {note && <p>{note}</p>}
          </li>
        ))}
      </ul>
      <p>Only nine viewers? Then one kid getting called to dinner looks like a cliff. Show a friend instead, and watch when they look away.</p>

      <h2 id="locked" className={styles.target}>Nobody came? Check the door</h2>
      <div className={styles.door}>
        <Clip name="open-door" alt="An open front door on a rainy night, with nobody outside" />
        <ul>
          <li><strong>Under 18?</strong> New TikTok and Instagram accounts start private. YouTube uploads do too.</li>
          <li><strong>Under 16?</strong> TikTok won’t put you on strangers’ For You pages, even if you’re public. It’s your age, not your video.</li>
          <li><strong>Copied a video?</strong> TikTok can keep it off For You. Its analytics tell you if that happened.</li>
        </ul>
      </div>
      <p>Public means strangers can watch, so ask a parent first. <Link href="/guides/post-your-video">The posting guide</Link> has the settings.</p>

      <h2>Sometimes it’s just bad luck</h2>
      <Clip name="grandma" alt="Grandma stands in the street and folds her arms, not impressed" isWide />
      <p>Good videos get ignored too. Nobody can promise you views, and that includes us. Make the next one anyway.</p>

      <Sources
        checked="December 2026"
        links={[
          ['TikTok: finding your retention rate', 'https://www.tiktok.com/creator-academy/en/article/analytics-tool-video-performance'],
          ['TikTok: opening your analytics', 'https://www.tiktok.com/creator-academy/en/article/tool-analytics-intro'],
          ['TikTok: why a video isn’t recommended', 'https://www.tiktok.com/creator-academy/en/article/video-not-recommended'],
          ['TikTok: privacy settings under 18', 'https://support.tiktok.com/en/account-and-privacy/account-privacy-settings/privacy-and-safety-settings-for-users-under-age-18'],
          ['YouTube: audience retention', 'https://support.google.com/youtube/answer/9314415'],
          ['YouTube: private and public videos', 'https://support.google.com/youtube/answer/157177'],
          ['Instagram: insights', 'https://help.instagram.com/788388387972460'],
          ['Instagram: public and private accounts', 'https://help.instagram.com/517073653436611'],
          ['Instagram’s retention chart, reported by Social Media Today', 'https://www.socialmediatoday.com/news/instagram-adds-retention-insights-reels/758464/'],
        ]}
      />
    </>
  );
}
