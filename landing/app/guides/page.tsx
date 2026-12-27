import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import BuyFor from '../../components/BuyFor';
import BuyLabel from '../../components/BuyLabel';
import Footer from '../../components/Footer';
import TopBar from '../../components/TopBar';
import { PRICE } from '../price';
import { articles } from './articles';
import { guideGroups, guidesIntro } from './guides';

export const metadata: Metadata = {
  title: 'Guides: how to make “In this town” Roblox videos',
  description: 'Step-by-step help for making your own “In this town” videos: ideas, scripts, characters, shots and posting. No coding or editing needed.',
  alternates: { types: { 'text/markdown': '/guides.md' } },
};

export default function Guides() {
  return (
    <>
      <main className="guides">
        <div className="guides-top">
          <TopBar price={PRICE} />
          <div className="guides-title">
            <h1>Make your own <span>“In this town”</span> video.</h1>
            <p>{guidesIntro}</p>
            <nav className="guides-jump" aria-label="Guide topics">
              {guideGroups.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
            </nav>
          </div>
        </div>

        {guideGroups.map(({ id, title, guides }, group) => (
          <section key={id} id={id} className="guide-group" aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>{title}</h2>
            <ul>
              {guides.map(({ slug, title: name, summary }) => (
                <li key={slug} className={articles[slug] ? 'is-open' : undefined}>
                  {/* Placeholder: a frame from one of our videos, until the guide has its own picture. */}
                  <Image src={`/guides/${slug}.jpg`} alt="" width={640} height={480} sizes="(max-width: 520px) 92vw, (max-width: 940px) 46vw, 270px" priority={group === 0} />
                  <h3>{articles[slug] ? <Link href={`/guides/${slug}`}>{name}</Link> : name}</h3>
                  <p>{summary}</p>
                  {!articles[slug] && <p className="soon">Coming soon</p>}
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="guides-app" aria-labelledby="guides-app">
          <h2 id="guides-app">Or skip ahead.</h2>
          <p>The street is built. The Mayor is angry. All that’s missing is one dumb law.</p>
          <Link href="/#buy" className="buy"><BuyLabel /></Link>
          <BuyFor />
        </section>
      </main>
      <Footer />
    </>
  );
}
