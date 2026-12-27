import Link from 'next/link';
import Clip from '../../../components/Clip';
import { MarkdownOnly, Prompt, Step, WebOnly } from '../../../components/GuideParts';
import styles from './TwistEnding.module.css';

const twists = [
  {
    law: 'Every front door has to be yellow.',
    clue: 'Old Mr. Pell walks into our kitchen most nights. Mom just sets another plate.',
    type: 'It protected someone',
    truth: 'He can’t remember which house is his. So now they all are.',
  },
  {
    law: 'It’s illegal to ask about the second floor of Town Hall.',
    clue: 'Every night, a basket comes down from the window. The baker fills it with sandwiches.',
    type: 'It hid a mistake',
    truth: 'They forgot to build stairs. The first Mayor is still up there.',
  },
  {
    law: 'It’s illegal to throw a ball back over a fence.',
    clue: 'Mrs. Voss has ninety balls. She always has two glasses of lemonade out.',
    type: 'Someone was lonely',
    truth: 'You have to knock and ask for it. Nobody else ever knocks.',
  },
  {
    law: 'It’s illegal to feed the ducks.',
    clue: 'They stand outside my window every morning. Just mine.',
    type: 'The narrator caused it',
    truth: 'I fed one. Once. It told the others.',
  },
  {
    law: 'It’s illegal to turn the scarecrow around.',
    clue: 'Ours has its back to the corn. It faces the woods.',
    type: 'It was a warning',
    truth: 'It was never there for the crows.',
  },
];

export default function TwistEnding() {
  return (
    <>
      <p className="lead">“One door to the left.” The law was the first thing you heard, and it still got you.</p>
      <p>That’s half the trick: it was in front of you the whole time. Here’s the other half. Your ending should answer this:</p>
      <p className="fill-in">Why does this law <span>exist</span>?</p>

      <h2>The clue you walked right past</h2>
      <p>This is from No Umbrellas. Spoilers, so <Link href="/guides/make-your-first-video">watch it first</Link>.</p>
      <div className={styles.pair}>
        <div>
          <Clip name="mayor-window" alt="The Mayor watches the rain from his window, looking angry" />
          <strong>First watch</strong>
          <span>He counts us when it rains. What a creep.</span>
        </div>
        <div>
          <Clip name="twist" alt="The Mayor confesses with his hat in his hands, and Grandma gasps" />
          <strong>Second watch</strong>
          <span>He’s Grandpa. He’s checking nobody gives Grandma an umbrella before he does.</span>
        </div>
      </div>
      <p>There’s another one, and nobody says a word about it.</p>
      <div className={styles.pair}>
        <div>
          <Clip name="grandpa-leaves" alt="Grandpa from behind on a rainy night, in a dark green coat" />
          <strong>Grandpa leaves</strong>
          <span>We only see his back.</span>
        </div>
        <div>
          <Clip name="soaking" alt="The Mayor stands in the doorway in the same green coat" />
          <strong>The Mayor knocks</strong>
          <span>Same coat. Same hair.</span>
        </div>
      </div>

      <h2>Now hide your own</h2>
      <p className={styles.line}>In this town, it’s illegal to ask where the river is.</p>
      <p>There’s a lovely bridge, though. So why the law?</p>
      <Step number={1} title="Write the ending first">
        <p className={styles.line}>There was never a river. It was a coffee stain on the map.</p>
        <p>You can’t hide a clue until you know what it’s a clue to.</p>
      </Step>
      <Step number={2} title="Plant one clue">
        <p className={styles.line}>The Mayor drinks <mark>coffee</mark> while he draws maps.</p>
        <p>Put it near the start. This one’s too suspicious, though. Why are you telling me?</p>
      </Step>
      <Step number={3} title="Hide it in a joke">
        <p className={styles.line}>The Mayor drew our map himself. It took him one afternoon and <mark>nine coffees</mark>.</p>
        <p>Now it’s just a joke about the Mayor. People laugh, and stop looking.</p>
      </Step>
      <p>The <Link href="/guides/script-template">script template</Link> shows where it all goes. The top line has <Link href="/guides/first-line">its own guide</Link>.</p>

      <h2>Five secrets a law can hide</h2>
      <p>Read the law and the clue. <WebOnly>Guess, then tap. The first one’s on us.</WebOnly><MarkdownOnly>Guess, then read on.</MarkdownOnly></p>
      <div className={styles.guesses}>
        {twists.map(({ law, clue, type, truth }, index) => (
          <details key={type} className={styles.guess} open={index === 0}>
            <summary>
              <strong>{law}</strong>
              <span className={styles.clue}>{clue}</span>
              <span className={styles.ask}>So why the law?</span>
            </summary>
            <div>
              <p className={styles.type}>{type}</p>
              <p className={styles.truth}>{truth}</p>
            </div>
          </details>
        ))}
      </div>

      <h2>Twists that make people groan</h2>
      <ul>
        <li><strong>It was all a dream.</strong> Then none of it mattered.</li>
        <li><strong>Everyone’s dead.</strong> Then who’s running the bakery?</li>
        <li><strong>Surprise, magic!</strong> Nobody can guess a rule you made up at the end.</li>
      </ul>

      <h2>Try it on a friend</h2>
      <p>Read them everything except the ending. Ask why the law exists. Then tell them.</p>
      <ul className="answers">
        <li><strong>They guessed it</strong> Your clue is too loud. Hide it in a better joke.</li>
        <li><strong>They said “huh?”</strong> Your clue is missing. Add one near the start.</li>
        <li><strong>They said “ohhh, the COFFEE”</strong> They’re kicking themselves. Don’t touch a word.</li>
      </ul>

      <h2>Got a law, but no reason?</h2>
      <p>Paste this into any AI app and fill in the blank. Then pick one, or steal half of two.</p>
      <Prompt text={'My story starts: “In this town, it’s illegal to ______.”\n\nGive me five secret reasons this law exists. Make some funny, some sad and one creepy. Each is one sentence about somebody in the town, plus one small clue we could see early on. No dreams, no “everyone was dead”, no new magic.\n\nDon’t write the story. I’m doing that.'} />
    </>
  );
}
