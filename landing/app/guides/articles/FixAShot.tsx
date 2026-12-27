import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Clip from '../../../components/Clip';
import CopyButton from '../../../components/CopyButton';
import { Chat, Prompt } from '../../../components/GuideParts';
import styles from './FixAShot.module.css';

interface Problem {
  /** Also the name of its two pictures in `public/guides/pics/`. */
  id: string;
  label: string;
  name: string;
  joke: string;
  message: string;
  bad: string;
  good: string;
  more?: ReactNode;
}

const problems: Problem[] = [
  {
    id: 'small',
    label: 'Too small',
    name: 'Ant grandma',
    joke: 'There’s a grandma in this picture. Keep looking.',
    message: 'They’re way too small in this part. Get a lot closer, so I can read their face on a phone.',
    bad: 'Grandma stands far away, tiny in front of a house',
    good: 'Grandma fills the picture with her arms up, thrilled',
    more: <>How close is close? <Link href="/guides/viral-look">See the camera guide.</Link></>,
  },
  {
    id: 'cut',
    label: 'Head cut off',
    name: 'Jacket commercial',
    joke: 'Great jacket. Who’s in it?',
    message: 'The head is cut off in this part. Show the whole head, and keep it in the picture until the shot ends.',
    bad: 'A jacket fills the picture, and the head above it is cut off at the mouth',
    good: 'The same woman, with her whole head in the picture',
  },
  {
    id: 'stiff',
    label: 'Too stiff',
    name: 'Two fridges talking',
    joke: 'The Mayor is furious here. You can tell by nothing.',
    message: 'Everyone just stands there in this part. Give each person a face and a pose that fit the words, and change them on the word that matters most.',
    bad: 'The narrator and the Mayor stand side by side with their arms down',
    good: 'The Mayor glares and points, and the narrator throws his arms up in shock',
    more: <>Know which face you want? <Link href="/guides/reaction-faces">Ask for it by name.</Link></>,
  },
  {
    id: 'empty',
    label: 'Too empty',
    name: 'Lost in the sky',
    joke: 'He’s a baker. What does he bake, clouds?',
    message: 'This part looks empty. Put them in a real place from the story, with things behind them, and someone to react to if it fits.',
    bad: 'The baker stands alone in front of plain blue',
    good: 'The baker and a happy kid wave on a street with a tree and a house',
  },
  {
    id: 'dark',
    label: 'Too dark',
    name: 'Who unplugged the moon?',
    joke: 'Something scary is happening. We’ll take your word for it.',
    message: 'This part is too dark. Keep the gloomy mood, but add enough light to see every face clearly.',
    bad: 'The narrator is almost invisible in the dark',
    good: 'The narrator worries in the rain, and his face is easy to see',
  },
  {
    id: 'same',
    label: 'All look alike',
    name: 'Copy, paste, paste',
    joke: 'One of them stole the bread. Good luck.',
    message: 'Everyone in this part looks alike. Keep my main character the same. Give everyone else their own hair, shirt color and height, plus one thing nobody else has. Use their new looks in every shot.',
    bad: 'Three identical boys in yellow hoodies stand in a row',
    good: 'Grandma in purple, the tall Mayor in a top hat and a kid in green overalls',
    more: <>Or <Link href="/guides/make-a-character">design them yourself</Link>.</>,
  },
];

const others = [
  { name: 'Ghost hands', message: 'A hand goes through something in this part. Fix it, then check the whole movement from start to end, so nothing passes through anything else.' },
  { name: 'Yelling at a wall', message: 'Someone is facing the wrong way in this part. Turn them toward whoever they’re talking to, but keep their face where I can see it.' },
  { name: 'Word mustache', message: 'The caption covers someone’s face in this part. Move the camera so the whole face is above the words.' },
  { name: 'Says soup, shows a shoe', message: 'What we see doesn’t match the words in this part. Show the thing they’re talking about, right when they say it. Don’t change the words.' },
  { name: 'Wait, what was that?', message: 'This part goes by too fast. Stay on it a little longer, or join it with the next shot. Don’t change the words.' },
  { name: 'Who’s this guy?', message: 'Someone in this part looks different from the shot before. Match their hair, their clothes and what they’re carrying, then check every other shot they’re in.' },
];

/** What to send the agent. The label tells the page's many Copy buttons apart. */
function Message({ text, label }: { text: string; label: string }) {
  return (
    <div className={styles.message}>
      <p>{text}</p>
      <CopyButton text={text} label={`the fix for ${label}`} />
    </div>
  );
}

export default function FixAShot() {
  return (
    <>
      <p className="lead">Pause on the weird part. Find it here. Copy the message, send it, done.</p>
      <nav className={styles.jump} aria-label="Problems">
        {problems.map(({ id, label }) => (
          <a key={id} href={`#${id}`}>
            <Image src={`/guides/pics/fix-${id}-bad.jpg`} alt="" width={540} height={960} sizes="(max-width: 760px) 30vw, 230px" />
            <span>{label}</span>
          </a>
        ))}
        <a href="#other">Something else</a>
        <a href="#off">It just feels off</a>
      </nav>
      <p>All of these say “this part”. In our app, that’s wherever you paused in the <strong>Editor</strong> tab. Your agent can see it. Anywhere else, add the words we hear at that moment.</p>

      {problems.map(({ id, label, name, joke, message, bad, good, more }) => (
        <section key={id} id={id} className={styles.problem}>
          <h2>{name}</h2>
          <p>{joke}</p>
          <div className={styles.pair}>
            <figure>
              <Image src={`/guides/pics/fix-${id}-bad.jpg`} alt={bad} width={540} height={960} sizes="(max-width: 760px) 46vw, 350px" />
              <figcaption>{label}</figcaption>
            </figure>
            <figure>
              <Image src={`/guides/pics/fix-${id}-good.jpg`} alt={good} width={540} height={960} sizes="(max-width: 760px) 46vw, 350px" />
              <figcaption className={styles.fixed}>Fixed</figcaption>
            </figure>
          </div>
          <Message text={message} label={name} />
          {more && <p>{more}</p>}
        </section>
      ))}

      <h2 id="other" className={styles.target}>Six more, no photos</h2>
      <p>Nobody would pose for these.</p>
      <ul className={styles.others}>
        {others.map(({ name, message }) => (
          <li key={name}>
            <h3>{name}</h3>
            <Message text={message} label={name} />
          </li>
        ))}
      </ul>

      <h2>Yours isn’t here?</h2>
      <p>Say what you see and what you want. How to do it is the agent’s problem.</p>
      <div className="versus">
        <Chat label="Works" messages={[{ from: 'you', text: 'she’s tiny, get closer' }]} />
        <Chat label="Doesn’t" messages={[{ from: 'you', text: 'adjust the camera' }]} />
      </div>

      <h2>The fix made it worse</h2>
      <Clip name="flying-grandma" alt="Grandma flies through the air above the street while two neighbors watch" isWide />
      <p>You asked for a little hop. It happens. Send this, then try again with different words.</p>
      <Prompt text="Put it back how it was." />

      <h2 id="off" className={styles.target}>It’s just… off</h2>
      <p>You don’t have to know why. Make the agent find out.</p>
      <Prompt text={'Look at my whole video as if you’ve never seen it before. Pick the five weakest shots: anything confusing, empty, stiff, too dark, or too much like the shot before it.\n\nFix those five and leave the rest alone. Don’t change any of the words.\n\nThen tell me what was wrong with each one, and play me the video.'} />
      <p>In the app, there’s one like it in the <strong>Polish</strong> step of the <strong>Instructions</strong> tab, called <strong>Second opinion</strong>.</p>
    </>
  );
}
