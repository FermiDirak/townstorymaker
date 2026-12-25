import Image from 'next/image';
import BuyButton from '../components/BuyButton';
import Film from '../components/Film';
import Phone from '../components/Phone';

const PRICE = '$19.99';

const samples = [
  { name: 'no-sitting', title: 'No Sitting', rule: 'It’s illegal to sit down.' },
  { name: 'no-umbrellas', title: 'No Umbrellas', rule: 'If it rains, you get wet.' },
  { name: 'no-left-turns', title: 'No Left Turns', rule: 'Everything is on the left.' },
];

const steps = [
  {
    still: 'write-down',
    alt: 'A blocky character in a yellow shirt holding a page that says My Idea',
    title: 'Write the story',
    text: 'One ridiculous rule, a few short paragraphs, plain words. If you’re stuck, your agent can pitch five ideas. It never changes a line you wrote.',
  },
  {
    still: 'built-street',
    alt: 'A small robot standing in front of a street of houses',
    title: 'Your agent builds the town',
    text: 'It plans the cast and places, you approve the plan, and it builds every shot in 3D. Cuts and captions follow the voice, word by word.',
  },
  {
    still: 'hold-that',
    alt: 'The writer in a red chair, giving the robot directions in the rain',
    title: 'Ask for changes',
    text: 'Watch it in the app and say what’s wrong. “Shot 12, hold longer” is a complete instruction.',
  },
  {
    still: 'famous',
    alt: 'The whole town cheering on a stage',
    title: 'Export and post',
    text: 'You get a 1080 × 1920 MP4 at 30 frames a second, ready for TikTok, Reels and Shorts. The videos you make are yours.',
  },
];

const questions = [
  {
    question: 'What do I need?',
    answer: 'A Mac, and a coding agent such as Claude Code or Codex. The agent isn’t included, and its maker may charge you separately for it.',
  },
  {
    question: 'Do I need to know how to code or edit?',
    answer: 'No. Your agent writes the code behind each shot. You write the story and tell it what to change.',
  },
  {
    question: 'Whose voice is it?',
    answer: 'Whichever you like. Record your own, connect a text-to-speech service, or start with the voice built into your Mac.',
  },
  {
    question: 'Can I add my own characters and music?',
    answer: 'Yes. Ask your agent for new characters and props, load 3D models from Blender as .glb files, and add any music you have the rights to use.',
  },
];

export default function Page() {
  return (
    <>
      <header className="top">
        <span className="wordmark">TownStorymaker</span>
        <a href="#buy">Buy for {PRICE}</a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-film"><Film name="trailer" title="The TownStorymaker trailer" isEager /></div>
          <h1>In this town, nobody edits videos.</h1>
          <p className="lede">
            You write a short story. Your coding agent turns it into an “In this town” video, with a cast, a street and a Mayor.
          </p>
          <BuyButton>{`Buy the download for ${PRICE}`}</BuyButton>
          <p className="terms">For Mac. Pay once.</p>
        </section>

        <section className="street" aria-labelledby="samples">
          <h2 id="samples">Three stories from town</h2>
          <p>Each one was written as a script and made in TownStorymaker. Tap one for sound.</p>
          <ul className="phones">
            {samples.map((sample) => <Phone key={sample.name} {...sample} />)}
          </ul>
        </section>

        <section className="how" aria-labelledby="how">
          <h2 id="how">You write it. The town acts it out.</h2>
          <ol>
            {steps.map(({ still, alt, title, text }) => (
              <li key={still}>
                <Image src={`/stills/${still}.jpg`} alt={alt} width={1000} height={563} sizes="(max-width: 760px) 92vw, 540px" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="questions" aria-labelledby="questions">
          <h2 id="questions">Before you move in</h2>
          <dl>
            {questions.map(({ question, answer }) => (
              <div key={question}>
                <dt>{question}</dt>
                <dd>{answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="buy-section" id="buy" aria-labelledby="buy-title">
          <div className="sign">
            <h2 id="buy-title">Now entering<br />your town</h2>
            <p className="price">{PRICE}</p>
            <p>The Studio app for Mac, the command-line tool your agent uses, and a starter town with its cast.</p>
            <BuyButton>{`Buy the download for ${PRICE}`}</BuyButton>
          </div>
          <div className="posts" aria-hidden="true" />
        </section>
      </main>

      <footer>
        <span>TownStorymaker</span>
        <span>It is illegal to ask the Mayor about the umbrella.</span>
      </footer>
    </>
  );
}
