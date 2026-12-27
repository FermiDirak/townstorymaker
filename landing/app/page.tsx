import type { Metadata } from 'next';
import Image from 'next/image';
import BuyButton from '../components/BuyButton';
import Film from '../components/Film';
import Phone from '../components/Phone';
import Footer from '../components/Footer';
import TopBar from '../components/TopBar';
import Town from '../components/Town';
import studio from '../public/stills/studio.jpg';
import { headline, included, lede, questions, samples, steps } from './home';
import { PRICE } from './price';

export const metadata: Metadata = {
  alternates: { types: { 'text/markdown': '/index.md' } },
};

export default function Page() {
  return (
    <>
      <main>
        <Town mood="day">
          <TopBar price={PRICE} />
          <section className="hero">
            <div className="hero-film"><Film name="trailer" title="The TownStoryMaker trailer" isEager /></div>
            <h1>{headline}</h1>
            <p className="lede">{lede}</p>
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

        <section className="studio" aria-labelledby="studio">
          <h2 id="studio">Your agent does the work.<br />You sit in the big chair.</h2>
          <div className="window">
            <span className="lights" aria-hidden="true"><i /><i /><i /></span>
            <Image
              src={studio}
              alt="TownStoryMaker Studio, with the video on the left, the script on the right and every shot along the bottom"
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
              <p>{included}</p>
              <BuyButton>{`Buy the download for ${PRICE}`}</BuyButton>
            </div>
            <div className="posts" aria-hidden="true" />
          </section>
        </Town>
      </main>

      <Footer />
    </>
  );
}
