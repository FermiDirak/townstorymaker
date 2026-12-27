import Link from 'next/link';
import Clip from '../../../components/Clip';
import { Prompt, Step } from '../../../components/GuideParts';
import styles from './FirstLine.module.css';

/** A weak first line, crossed out, above the one that replaces it. */
function Fix({ before, after }: { before: string; after: string[] }) {
  return (
    <div className={styles.fix}>
      <p className={styles.before}><span className="hidden">Before: </span><del>{before}</del></p>
      <p className={styles.after}><span className="hidden">After: </span>{after.map((line) => <ins key={line}>{line} </ins>)}</p>
    </div>
  );
}

const prompt = `Write ten first lines for a short, funny video. My law: in this town, it’s illegal to [YOUR LAW].

Rules:
- Start every one with “In this town,” and say the law in ten words or fewer.
- Then add one more sentence, six words or fewer, that puts me in trouble. I’m a kid, and I’m telling the story.
- Say it like it’s normal. No exclamation marks, no questions, no “crazy” or “strange”.
- Use everyday things a seven-year-old knows. I have to be able to show it on screen.
- Don’t explain why the law exists.

Make all ten kinds of trouble different. Then tell me which two would make a friend ask “why?”`;

export default function FirstLine() {
  return (
    <>
      <p className="lead">“In this town, it’s illegal to sit down.” You’re probably sitting down right now. That’s why it works.</p>
      <p>Then he says “Except for me.” Three words, and now you want to know what makes him so special.</p>
      <p>Here are four bad first lines, and one trick to fix each.</p>

      <Step number={1} title="Don’t say hello">
        <Fix before="Hey guys! Today I’m going to tell you about a really strange town." after={['In this town, it’s illegal to look up.']} />
        <p>Start with “In this town” and go straight to the law. Nobody misses the hello.</p>
      </Step>

      <Step number={2} title="Ban something everyone does">
        <Fix before="In this town, it’s illegal to ride a giraffe to work." after={['In this town, it’s illegal to use the front door.']} />
        <p>Nobody was going to ride the giraffe. Everybody has a front door.</p>
      </Step>

      <Step number={3} title="Say it like it’s normal">
        <Fix before="You won’t BELIEVE this town’s INSANE law about lines!!!" after={['In this town, it’s illegal to be first in line.', 'Nobody’s had ice cream since May.']} />
        <p>You’ve lived here your whole life. You’re not shocked. You just miss ice cream.</p>
      </Step>

      <Step number={4} title="Now get yourself in trouble">
        <Fix before="In this town, it’s illegal to touch the statue. The statue is very old and made of stone." after={['In this town, it’s illegal to touch the statue.', 'I have its arm.']} />
        <p>Skip the history lesson. Tell us what you did.</p>
      </Step>

      <h2>Test it on a friend</h2>
      <p>Text them your line and nothing else. If they ask “why?”, keep it.</p>
      <div className="versus">
        <figure className="chat">
          <figcaption>Keep it</figcaption>
          <p className="bubble bubble-you"><span className="hidden">You: </span>In this town, it’s illegal to touch the statue. I have its arm.</p>
          <p className="bubble bubble-ai"><span className="hidden">Friend: </span>why do you have its arm</p>
        </figure>
        <figure className="chat">
          <figcaption>Fix it</figcaption>
          <p className="bubble bubble-you"><span className="hidden">You: </span>In this town, it’s illegal to ride a giraffe to work.</p>
          <p className="bubble bubble-ai"><span className="hidden">Friend: </span>lol ok</p>
        </figure>
      </div>

      <h2>What do we see while you say it?</h2>
      <p>The law, already happening. Never a black screen with words on it.</p>
      <div className={styles.shots} tabIndex={0} role="group" aria-label="First shots">
        <div>
          <div className={styles.card} role="img" aria-label="A black screen that says The Town Where Nobody Sits, Part 1"><b>The Town Where Nobody Sits</b><span>Part 1</span></div>
          <strong>Not a title card</strong>
          <span>That’s just hello again, but typed.</span>
        </div>
        <div>
          <Clip name="standing" alt="Three neighbors stand stiffly in the street" />
          <strong>People obeying it</strong>
          <span>Everyone’s standing. Even the Mayor.</span>
        </div>
        <div>
          <Clip name="sitting" alt="A smug boy sits on a chair in the street" />
          <strong>Someone breaking it</strong>
          <span>One chair. One smug kid.</span>
        </div>
        <div>
          <Clip name="no-left" alt="The Mayor stands by a no left turn sign with his arms crossed" />
          <strong>Hard to show? Use a sign</strong>
          <span>And an angry Mayor, if you have one.</span>
        </div>
      </div>

      <h2>Stuck? Make an AI write ten</h2>
      <p>Paste this into any AI app and put your law in the brackets. Most of the ten will be bad. You need one.</p>
      <Prompt text={prompt} />
      <p>No law yet? <Link href="/guides/story-ideas">Take one of our 50.</Link> Got your line? <Link href="/guides/script-template">Write the rest.</Link></p>
    </>
  );
}
