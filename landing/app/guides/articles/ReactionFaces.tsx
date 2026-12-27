import Image from 'next/image';
import Link from 'next/link';
import { Chat, MarkdownOnly, Prompt, Scenes, WebOnly } from '../../../components/GuideParts';
import styles from './ReactionFaces.module.css';

/** In story order: the lines tell one when they're tapped from first to last. */
const faces = [
  { name: 'neutral', when: 'You’re saying something insane like it’s the weather.', says: 'Bees run our bank.' },
  { name: 'hopeful', when: 'You asked for a dog, and Dad said “hmm.”', says: 'I asked for a loan.' },
  { name: 'happy', when: 'Nothing’s gone wrong yet. Give it a second.', says: 'They said yes!' },
  { name: 'smug', when: 'You know who ate the cake. You’re not telling.', says: 'I bought a goat.' },
  { name: 'worried', when: 'You heard glass break, and now your brother’s being quiet.', says: 'They want it back.' },
  { name: 'shocked', when: 'The statue blinked.', says: 'In HONEY?' },
  { name: 'angry', when: 'Someone ate your fries. Someone you trusted.', says: 'Nobody said honey!' },
  { name: 'sad', when: 'Everyone got picked for a team. Even the dog.', says: 'They took the goat.' },
  { name: 'crying', when: 'The lost dog from the start walks back in.', says: 'He looked back.' },
  { name: 'sleepy', when: 'It’s 3 a.m. The Mayor’s still giving his speech.', says: 'Now I work nights.' },
];

const crowd = ['panic-baker', 'panic-teacher', 'reaction-neutral', 'panic-grandma'];

const prompt = `Check every face in my video, one shot at a time.

- Each face should change exactly on the word that causes it. If it’s early or late, move it.
- Nobody on screen keeps the same face for longer than about a second and a half, unless that’s the joke.
- Before a big shock, start with a neutral face.
- Only one moment gets crying. If there are more, ask me which to keep.

Don’t change my words. When you’re done, list each change and the word it’s on.`;

export default function ReactionFaces() {
  return (
    <>
      <p className="lead">There are only ten faces. That’s plenty. The funny part is when you swap them.</p>

      <h2>Pick a face</h2>
      <p><WebOnly>Tap</WebOnly><MarkdownOnly>Read</MarkdownOnly> them in order. It’s a very short tragedy.</p>
      <fieldset className={styles.picker}>
        <legend className="hidden">The ten faces</legend>
        <div className={styles.faces}>
          {faces.map(({ name, when, says }, index) => (
            <label key={name} className={styles.face}>
              <input type="radio" name="face" value={name} defaultChecked={index === 0} />
              <span className={styles.picture}>
                <Image src={`/guides/pics/reaction-${name}.jpg`} alt="" width={400} height={400} sizes="(max-width: 760px) 60vw, 300px" />
                <WebOnly><span className={styles.says}>{says}</span></WebOnly>
              </span>
              <span className={styles.about}><strong>{name[0].toUpperCase() + name.slice(1)}</strong>{when}<MarkdownOnly> He says: “{says}”</MarkdownOnly></span>
            </label>
          ))}
        </div>
      </fieldset>

      <h2>Swap it on the exact word</h2>
      <p>The face doesn’t fade or melt into the next one. It snaps, right on the word that causes it.</p>
      <div className={styles.swap}>
        <div>
          <Image src="/guides/pics/reaction-neutral.jpg" alt="A boy in a yellow jacket with a calm little smile" width={400} height={400} sizes="(max-width: 760px) 46vw, 360px" />
          <p>I opened the fridge, and the</p>
        </div>
        <div>
          <Image src="/guides/pics/reaction-shocked.jpg" alt="The same boy, suddenly shocked" width={400} height={400} sizes="(max-width: 760px) 46vw, 360px" />
          <p><mark>Mayor</mark> was inside.</p>
        </div>
      </div>
      <ul className="answers">
        <li><strong>On “fridge”? Too early.</strong> His face just spoiled the joke.</li>
        <li><strong>After “inside”? Too late.</strong> We already gasped. He’s copying us.</li>
      </ul>
      <p>Watch the word and the face together:</p>
      <Scenes
        scenes={[
          { clip: 'sitting', alt: 'A boy sits down on a chair in the street, then turns smug', title: 'On “me”', text: 'Neutral, then smug.' },
          { clip: 'the-rule', alt: 'The Mayor holds up his no umbrellas rule, then turns angry', title: 'On “rule”', text: 'Neutral, then angry.' },
          { clip: 'grandma-cries', alt: 'Grandma looks worried, then shocked, then cries', title: 'On “else”', text: 'Worried, then shocked. The tears wait until the line’s over.' },
        ]}
      />

      <h2>Four cheap tricks</h2>
      <h3>Go blank before the big one</h3>
      <p>Shocked after worried is fine. Shocked after nothing at all is funny.</p>
      <h3>Everyone panics. You don’t.</h3>
      <div className={styles.crowd} role="img" aria-label="A shocked baker, a worried teacher, a perfectly calm boy, and Grandma in tears">
        {crowd.map((name) => <Image key={name} src={`/guides/pics/${name}.jpg`} alt="" width={400} height={400} sizes="(max-width: 760px) 23vw, 180px" />)}
      </div>
      <p>Third from the left is telling the story. It’s a normal Tuesday.</p>
      <h3>Don’t let a face go stale</h3>
      <p>After about a second and a half, change it. Or cut to someone else’s.</p>
      <h3>One cry per video</h3>
      <p>The first time, we’re sad. The third time, it’s a leak.</p>

      <h2>Now boss your agent around</h2>
      <p>Say who, which face and which word.</p>
      <Chat
        label="Things you can say"
        messages={[
          { from: 'you', text: 'on “umbrella”, switch grandma from smug to shocked, and hold it' },
          { from: 'you', text: 'keep me neutral here. everyone else panics' },
          { from: 'you', text: 'nobody cries until the goat leaves' },
          { from: 'you', text: 'get closer, i can’t see his face' },
        ]}
      />
      <p>Or fix the whole video in one go:</p>
      <Prompt text={prompt} />
      <p>Getting close is half the joke. <Link href="/guides/viral-look">Here’s when to zoom in.</Link></p>

      <h2>Need an eleventh face?</h2>
      <p>All ten come with our app. The square-headed characters you start with get simpler versions. Ask your agent for the “classic” style to get the ones on this page.</p>
      <p>Want a weirder one? Draw it as a square picture with a see-through background. Your own faces only fit the rounder heads, so ask your agent to switch to those first.</p>
    </>
  );
}
