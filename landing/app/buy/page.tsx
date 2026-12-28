import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import BuyButton from '../../components/BuyButton';
import BuyFor from '../../components/BuyFor';
import Clip from '../../components/Clip';
import Footer from '../../components/Footer';
import TopBar from '../../components/TopBar';
import Town from '../../components/Town';
import studio from '../../public/stills/studio.jpg';
import { PRICE } from '../price';
import { assets, comparison, faces, features, needs } from './copy';

const title = 'Get TownStoryMaker for Mac and Windows';
const description = `The app, a ready-made cast and a whole street. ${PRICE}, paid once. Bring your own AI agent.`;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: 'website', images: [{ url: '/videos/trailer.jpg', width: 1280, height: 720 }] },
};

export default function BuyPage() {
  return (
    <>
      <main>
        <div className="guide-top">
          <TopBar price={PRICE} isBuyPage />
          <section className="pitch">
            <div>
              <h1>The town comes with it.</h1>
              <p>An app, a cast and a whole street. You bring one dumb law and your AI agent.</p>
              <BuyButton />
              <BuyFor />
            </div>
            <Clip name="famous" alt="The baker, the teenager, the mayor, the kid and the teacher on a stage, in front of a red curtain" isWide />
          </section>
        </div>

        <section className="assets" aria-labelledby="assets">
          <h2 id="assets">The cast is already hired.</h2>
          <p className="section-lede">You don’t start with an empty street. All of this comes with the app, and your agent can change it or make more.</p>
          <ul className="faces">
            {faces.map((face) => (
              <li key={face}><Image src={`/guides/pics/reaction-${face}.jpg`} alt={`The teenager with a ${face} face`} width={500} height={500} /></li>
            ))}
          </ul>
          <ul className="asset-list">
            {assets.map((asset) => <li key={asset.title}><h3>{asset.title}</h3><p>{asset.text}</p></li>)}
          </ul>
        </section>

        <section className="studio" aria-labelledby="features">
          <h2 id="features">You talk. It builds.<br />You press play.</h2>
          <div className="window">
            <span className="lights" aria-hidden="true"><i /><i /><i /></span>
            <Image
              src={studio}
              alt="TownStoryMaker Studio, with the video on the left, the script on the right and every shot along the bottom"
              sizes="(max-width: 1240px) 94vw, 1160px"
            />
          </div>
          <ul className="features">
            {features.map((feature) => <li key={feature.title}><h3>{feature.title}</h3><p>{feature.text}</p></li>)}
          </ul>
          <div className="section-buy"><BuyButton /></div>
        </section>

        <section className="why" aria-labelledby="why">
          <h2 id="why">Why not just ask an AI?</h2>
          <p className="section-lede">You still will. But an AI on its own has no town, no cast and nowhere to show you the video. We give it all three.</p>
          <table>
            <thead>
              <tr><td /><th scope="col">Just an AI</th><th scope="col">Your AI + TownStoryMaker</th></tr>
            </thead>
            <tbody>
              {comparison.map(({ topic, alone, together }) => (
                <tr key={topic}><th scope="row">{topic}</th><td>{alone}</td><td>{together}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="section-buy"><BuyButton /></div>
        </section>

        <section className="needs" aria-labelledby="needs">
          <h2 id="needs">You need two things.</h2>
          <ul>
            {needs.map((need) => (
              <li key={need.title}>
                <h3>{need.title}</h3>
                <p>{need.text}</p>
                <Link href={need.link.href}>{need.link.label}</Link>
              </li>
            ))}
          </ul>
        </section>

        <Town mood="night">
          <section className="buy-section" aria-labelledby="buy-title">
            <div className="sign">
              <h2 id="buy-title">Population: you</h2>
              <p className="price">{PRICE}</p>
              <p>Paid once, and it updates itself. Not for you? You have 14 days to ask for a <Link href="/refunds">refund</Link>.</p>
              <BuyButton />
              <BuyFor />
            </div>
            <div className="posts" aria-hidden="true" />
          </section>
        </Town>
      </main>
      <Footer />
    </>
  );
}
