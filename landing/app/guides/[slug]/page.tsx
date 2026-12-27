import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BuyFor from '../../../components/BuyFor';
import BuyLabel from '../../../components/BuyLabel';
import Clip from '../../../components/Clip';
import Film from '../../../components/Film';
import Footer from '../../../components/Footer';
import TopBar from '../../../components/TopBar';
import { PRICE } from '../../price';
import { articles } from '../articles';
import { allGuides } from '../guides';

interface GuideProps {
  params: Promise<{ slug: string }>;
}

const written = allGuides.filter(({ slug }) => articles[slug]);

export const dynamicParams = false;

export function generateStaticParams() {
  return written.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: GuideProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = written.find((each) => each.slug === slug);
  if (!guide) return {};
  const { title, summary: description } = guide;
  return {
    title: `${title} | TownStoryMaker`,
    description,
    alternates: { types: { 'text/markdown': `/guides/${slug}.md` } },
    openGraph: { title, description, type: 'article', images: [`/guides/${slug}.jpg`] },
  };
}

export default async function GuidePage({ params }: GuideProps) {
  const { slug } = await params;
  const index = written.findIndex((each) => each.slug === slug);
  const guide = written[index];
  const Article = articles[slug];
  if (!guide || !Article) notFound();
  const { hero } = guide;
  const next = written[(index + 1) % written.length]!;

  return (
    <>
      <main className="guides">
        <div className="guide-top">
          <TopBar price={PRICE} />
          <div className="guide-title">
            <div>
              <Link href="/guides">All guides</Link>
              <h1>{guide.title}</h1>
              <p>{guide.summary}</p>
            </div>
            {hero && (
              <div className={`guide-hero${'isWide' in hero ? ' guide-hero-wide' : ''}`}>
                {'film' in hero ? <Film name={hero.film} title={guide.title} isEager /> : <Clip name={hero.clip} alt={hero.alt} isWide={hero.isWide} />}
              </div>
            )}
          </div>
        </div>
        <article className="article"><Article /></article>
        <nav className="guide-next" aria-label="Next guide">
          <Link href={`/guides/${next.slug}`}><span>Next guide</span>{next.title}</Link>
        </nav>
        <section className="guides-app" aria-labelledby="guides-app">
          <h2 id="guides-app">Your town is waiting.</h2>
          <p>The street is built. The Mayor is angry. All that’s missing is one dumb law.</p>
          <Link href="/#buy" className="buy"><BuyLabel /></Link>
          <BuyFor />
        </section>
      </main>
      <Footer />
    </>
  );
}
