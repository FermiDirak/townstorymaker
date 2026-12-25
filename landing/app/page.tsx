import Image from 'next/image';
import BuyButton from '../components/BuyButton';
import Film from '../components/Film';
import LawMaker from '../components/LawMaker';
import Phone from '../components/Phone';
import Town from '../components/Town';

const PRICE = '$19.99';

const samples = [
  { name: 'no-sitting', title: 'No Sitting', rule: 'It’s illegal to sit down.' },
  { name: 'no-umbrellas', title: 'No Umbrellas', rule: 'If it rains, you get wet.' },
  { name: 'no-left-turns', title: 'No Left Turns', rule: 'Everything is on the left.' },
];

const steps = [
  {
    title: 'Write the story',
    text: 'One ridiculous rule, a few short paragraphs, plain words. If you’re stuck, your agent can pitch five ideas. It never changes a line you wrote.',
  },
  {
    title: 'Your agent builds the town',
    text: 'It plans the cast and places, you approve the plan, and it builds every shot in 3D. Cuts and captions follow the voice, word by word.',
  },
  {
    title: 'Ask for changes',
    text: 'Watch it in the app and say what’s wrong. “Shot 12, hold longer” is a complete instruction.',
  },
  {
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
      <main>
        <Town mood="day">
          <header className="top">
            <span className="wordmark">TownStoryMaker</span>
            <a href="#buy">Buy for {PRICE}</a>
          </header>
          <section className="hero">
            <div className="hero-film"><Film name="trailer" title="The TownStoryMaker trailer" isEager /></div>
            <h1>In this town, nobody edits videos.</h1>
            <p className="lede">You write a short story. Your coding agent turns it into an “In this town” video. For Mac, paid once.</p>
            <BuyButton>{`Buy the download for ${PRICE}`}</BuyButton>
          </section>
        </Town>

        <section className="samples" aria-labelledby="samples">
          <div className="samples-title">
            <h2 id="samples">Three towns.<br />Three terrible laws.</h2>
            <p>Every one of these started as a page of plain writing. Tap a phone for sound.</p>
          </div>
          <ul className="phones">
            {samples.map((sample) => <Phone key={sample.name} {...sample} />)}
          </ul>
        </section>

        <section className="law-section" aria-labelledby="law"><LawMaker /></section>

        <section className="studio" aria-labelledby="studio">
          <h2 id="studio">Your agent does the work.<br />You sit in the big chair.</h2>
          <div className="window">
            <span className="lights" aria-hidden="true"><i /><i /><i /></span>
            <Image
              src="/stills/studio.jpg"
              alt="TownStoryMaker Studio, with the video on the left, the script on the right and every shot along the bottom"
              width={2560}
              height={1720}
              sizes="(max-width: 1240px) 94vw, 1160px"
            />
          </div>
          <ol>
            {steps.map(({ title, text }) => (
              <li key={title}>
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

        <Town mood="night">
          <section className="buy-section" id="buy" aria-labelledby="buy-title">
            <div className="sign">
              <h2 id="buy-title">Now entering<br />your town</h2>
              <p className="price">{PRICE}</p>
              <p>The Studio app for Mac, the command-line tool your agent uses, and a starter town with its cast.</p>
              <BuyButton>{`Buy the download for ${PRICE}`}</BuyButton>
            </div>
            <div className="posts" aria-hidden="true" />
          </section>
        </Town>
      </main>

      <footer>
        <span>TownStoryMaker</span>
        <span>It is illegal to ask the Mayor about the umbrella.</span>
      </footer>
    </>
  );
}
