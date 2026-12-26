import Image from 'next/image';
import Link from 'next/link';
import Clip from '../../../components/Clip';
import { Prompt, Step } from '../../../components/GuideParts';
import styles from './ViralLook.module.css';

/** One very short story, a sentence to a shot. ViralLook.module.css times the cuts. */
const story = [
  { line: 'In this town, it’s illegal to tag the Mayor.', picture: '/guides/pics/size-wide.jpg' },
  { line: 'He’s been winning since 1974.', picture: '/guides/pics/angle-low.jpg' },
  { line: 'I’m the shortest kid here.', picture: '/guides/pics/angle-high.jpg' },
  { line: 'He never saw me coming.', picture: '/guides/clips/move-shake.jpg' },
  { line: 'Now he’s It.', picture: '/guides/pics/size-close.jpg' },
];

/** Plays the story as it would look with a cut on every sentence, or with none. */
function Player({ isCut = false }: { isCut?: boolean }) {
  const label = isCut ? 'The story in five shots, with a new picture for every sentence' : 'The story in one shot, with the same picture of the Mayor the whole time';
  return (
    <div className={styles.player} role="img" aria-label={label}>
      {story.map(({ line, picture }) => (
        <div key={line}>
          <Image src={isCut ? picture : '/guides/pics/size-full.jpg'} alt="" width={540} height={960} sizes="(max-width: 760px) 45vw, 263px" />
          <span>{line}</span>
        </div>
      ))}
    </div>
  );
}

const sizes = [
  { name: 'wide', title: 'Wide', use: 'Somewhere new. Show us where we are.', alt: 'The Mayor, small, in front of a whole house and street' },
  { name: 'full', title: 'Head to toe', use: 'Walking, falling, dancing badly.', alt: 'The Mayor from his hat to his shoes' },
  { name: 'medium', title: 'Medium', use: 'Talking, or holding something.', alt: 'The Mayor from the knees up, with his arms crossed' },
  { name: 'close', title: 'Close', use: 'The joke. The gasp. The face.', alt: 'The Mayor’s annoyed face, filling the picture' },
];

const prompt = `My video feels slow. Please re-cut it. Keep the story, the words and the voices exactly the same.

- Start a new shot on nearly every sentence. In a long sentence, cut where the speaker pauses.
- Most shots should last 1 to 2 seconds. Big moments can have 2 to 3.
- Cut straight from one shot to the next. No fades.
- Keep something moving in every shot. Mostly, push the camera in slowly. If someone walks, follow them.
- Go wide when we get somewhere new. Go close for jokes and faces. Don’t use the same size twice in a row.
- Look up at anyone scary, and down at anyone who feels small.
- Shake the camera only for a knock, a slam or a shock.
- Use sunny light for normal life, sunset when things turn, and night for the big moment.
- Keep heads in the picture and faces above the captions.

Watch it back and fix the five weakest shots. Then tell me how many shots there were before, and how many there are now.`;

export default function ViralLook() {
  return (
    <>
      <p className="lead">We measured one popular short. It had 37 shots in 61 seconds.</p>
      <p>Ours, up there, has 20 in 43. Go on, count them.</p>

      <Step number={1} title="Cut on nearly every sentence">
        <p>Same story, same nine seconds. Which one would you keep watching?</p>
        <div className={styles.pair}>
          <div>
            <Player />
            <strong>One shot</strong>
            <span>A man stands there.</span>
          </div>
          <div>
            <Player isCut />
            <strong>Five shots</strong>
            <span>A man gets what’s coming.</span>
          </div>
        </div>
        <p>All we did was chop here:</p>
        <p className={styles.script}>
          {story.map(({ line }, index) => <span key={line}>{index > 0 && <i aria-label="cut" role="img" />}{line} </span>)}
        </p>
        <p>Most shots last a second or two. No fades. Just cut.</p>
      </Step>

      <Step number={2} title="Never park the camera">
        <div className={styles.pair}>
          <div>
            <Clip name="move-still" alt="The Mayor stands in the street. Nothing moves." />
            <strong>Parked</strong>
            <span>Did it freeze?</span>
          </div>
          <div>
            <Clip name="move-push" alt="The camera creeps toward the Mayor while he narrows his eyes and points" />
            <strong>Creeping in</strong>
            <span>Uh-oh. What did I do?</span>
          </div>
        </div>
        <p>Move in slowly on almost everything. If someone walks, go with them. If there’s a surprise behind them, back up.</p>
        <p>He moves too, see? <Link href="/guides/reaction-faces">Faces get their own guide.</Link></p>
      </Step>

      <Step number={3} title="Get close for the joke">
        <div className={styles.sizes} tabIndex={0} role="group" aria-label="Shot sizes">
          {sizes.map(({ name, title, use, alt }) => (
            <div key={name}>
              <Image src={`/guides/pics/size-${name}.jpg`} alt={alt} width={540} height={960} sizes="(max-width: 760px) 44vw, 170px" />
              <strong>{title}</strong>
              <span>{use}</span>
            </div>
          ))}
        </div>
        <p>Try not to use the same size twice in a row. Then pick who’s winning:</p>
        <div className={styles.pair}>
          <div>
            <Image src="/guides/pics/angle-low.jpg" alt="The Mayor from below, towering over the camera" width={540} height={960} sizes="(max-width: 760px) 45vw, 263px" />
            <strong>Look up</strong>
            <span>Scary. Owns the town.</span>
          </div>
          <div>
            <Image src="/guides/pics/angle-high.jpg" alt="A kid from above, small on a big empty street" width={540} height={960} sizes="(max-width: 760px) 45vw, 263px" />
            <strong>Look down</strong>
            <span>Small. In trouble. Not sorry.</span>
          </div>
        </div>
      </Step>

      <Step number={4} title="Save the shake">
        <div className={styles.shake}>
          <Clip name="move-shake" alt="The picture jolts, and the Mayor throws his arms up in shock" />
          <div>
            <h3>Shake it</h3>
            <ul>
              <li>A knock at midnight</li>
              <li>A slammed door</li>
              <li>“Your mom’s here”</li>
            </ul>
            <h3>Don’t</h3>
            <ul>
              <li>Breakfast</li>
            </ul>
          </div>
        </div>
        <p>One quick jolt, right on the word. Shake everything and we just feel seasick.</p>
      </Step>

      <h2>Then change the sky</h2>
      <div className={styles.pair}>
        <div>
          <Clip name="sunny-street" alt="Neighbors stand on a bright street under a blue sky" />
          <strong>Sunny</strong>
          <span>A normal day. Nobody’s worried.</span>
        </div>
        <div>
          <Clip name="night-street" alt="A man walks away down a dark, rainy street while a woman watches" />
          <strong>Night</strong>
          <span>The big moment. Everybody’s worried.</span>
        </div>
      </div>
      <p>In between, when it all starts to go wrong, use sunset.</p>

      <h2>Already made a slow one?</h2>
      <p>Send this to the agent that built it. Your words stay the same.</p>
      <Prompt text={prompt} />
      <p>Just one bad shot? <Link href="/guides/fix-a-shot">Fix that one instead.</Link></p>
    </>
  );
}
