import Image from 'next/image';
import Link from 'next/link';
import { Sources, Tip } from '../../../components/GuideParts';
import styles from './MakeMoney.module.css';

const apps = [
  {
    name: 'TikTok',
    goals: [['10,000', 'followers'], ['100,000', 'views in 30 days']],
    age: '18 and up',
    catch: 'Only pays for videos of a minute or more.',
  },
  {
    name: 'YouTube Shorts',
    goals: [['1,000', 'subscribers'], ['20 million', 'Shorts views in 90 days']],
    age: '18, or a parent collects',
    catch: 'Then 10 million every 90 days to keep getting Shorts ad money.',
  },
  {
    name: 'Instagram',
    goals: [['500', 'followers'], ['None', 'view minimum listed']],
    age: '18 and up',
    catch: 'It’s a tip jar. Viewers have to send you gifts.',
  },
];

const traps = [
  {
    picture: 'cast-police-chief',
    alt: 'A police chief with his arms crossed',
    title: 'A famous song',
    text: 'Play one for over a minute and TikTok may mute you. YouTube blocks Shorts that long if the owner claims the song.',
  },
  {
    picture: 'cast-librarian',
    alt: 'A librarian holding a megaphone',
    title: 'A free voice',
    text: 'Fish Audio’s free voices are for personal use. Pay, and pick one marked “Safe to use”.',
  },
  {
    picture: 'cast-brothers',
    alt: 'Two brothers in matching clothes, tied together by one long scarf',
    title: 'The same video, again',
    text: 'YouTube won’t pay for one story with new names, or AI videos that feel mass-produced.',
  },
  {
    picture: 'cast-janitor',
    alt: 'A janitor wearing a gold crown',
    title: 'Stuff that isn’t yours',
    text: 'Nice crown. Who made it? You need permission. The outfits in our clips don’t come with the app.',
  },
];

export default function MakeMoney() {
  return (
    <>
      <p className="lead">Probably not much. Probably not soon.</p>
      <p>Our longest sample video would earn exactly $0 from TikTok’s rewards program, even with a billion views.</p>

      <h2>What each app wants first</h2>
      <div className={styles.board}>
        {apps.map(({ name, goals, age, catch: small }) => (
          <section key={name}>
            <h3>{name}</h3>
            <dl>
              {goals.map(([number, unit]) => <div key={unit}><dt>{unit}</dt><dd>{number}</dd></div>)}
            </dl>
            <p className={styles.age}>Age: {age}</p>
            <p>{small}</p>
          </section>
        ))}
      </div>
      <p>YouTube’s numbers start February 1, 2027. Fans can send you tips sooner, at 500 subscribers and 3 million Shorts views in 90 days.</p>
      <p>Rules change, and not every country is included. Check inside the app.</p>

      <h2>The one-minute trap</h2>
      <div className={styles.minute} role="img" aria-label="Our longest sample lasts 43 seconds. TikTok’s rewards start at 60.">
        <p>Our longest sample <strong>0:43</strong></p>
        <div><i /></div>
        <p>TikTok starts paying <strong>1:00</strong></p>
      </div>
      <p>Don’t add 17 seconds of a man blinking. <Link href="/guides/no-views">People leave.</Link> Give the story one more disaster.</p>

      <h2>Four ways to lose the money</h2>
      <div className={styles.traps}>
        {traps.map(({ picture, alt, title, text }) => (
          <div key={picture}>
            <Image src={`/guides/pics/${picture}.jpg`} alt={alt} width={480} height={720} sizes="(max-width: 760px) 45vw, 350px" />
            <strong>{title}</strong>
            <span>{text}</span>
          </div>
        ))}
      </div>
      <p>Making a series? Change what happens, not just the law. <Link href="/guides/make-a-series">Here’s how.</Link></p>
      <Tip>
        <strong>About Roblox.</strong> Its rules say no using its name, logo or classic avatars commercially without a license. They don’t spell out videos that earn ad money. We’re not lawyers, so read them first.
      </Tip>

      <h2>Under 18? Don’t fake your birthday</h2>
      <p>TikTok won’t pay accounts with a fake one. YouTube ads are the one real option here, with a parent’s help.</p>

      <section className="parents">
        <h2>Hand this bit to your parent</h2>
        <ul>
          <li><strong>Whose account?</strong> For YouTube ads, your kid’s channel links to your AdSense account. TikTok and Instagram list no parent option.</li>
          <li><strong>Who gets paid?</strong> You do. Agree now on whose money it is.</li>
          <li><strong>Tax?</strong> Maybe, even on small amounts. In the US, over $400 a year in self-employment profit usually means filing a return. Ask a tax professional whose income it is.</li>
        </ul>
      </section>

      <h2>So why bother?</h2>
      <p>Because you made a whole town obey a dumb law. That’s worth showing someone. <Link href="/guides/post-your-video">Go post it.</Link></p>

      <Sources
        checked="December 2026"
        links={[
          ['TikTok Creator Rewards rules', 'https://www.tiktok.com/support/faq_detail?id=7581821550694013452&category=web_monetization'],
          ['TikTok Creator Rewards countries', 'https://www.tiktok.com/creator-academy/en/article/creator-rewards-program'],
          ['YouTube’s 2027 changes', 'https://support.google.com/youtube/answer/12843009?hl=en'],
          ['YouTube ages and ways to earn', 'https://support.google.com/youtube/answer/72857?hl=en'],
          ['YouTube payments under 18', 'https://support.google.com/adsense/answer/2533300?hl=en'],
          ['YouTube on repetitive and AI videos', 'https://support.google.com/youtube/answer/1311392?hl=en'],
          ['YouTube on songs in longer Shorts', 'https://support.google.com/youtube/answer/15424877?hl=en'],
          ['Instagram Gifts', 'https://help.instagram.com/738469380549477'],
          ['Instagram bonuses, by invitation', 'https://creators.instagram.com/bonuses'],
          ['Fish Audio’s terms', 'https://fish.audio/terms/'],
          ['Roblox name and logo rules', 'https://en.help.roblox.com/hc/en-us/articles/115001708126-Roblox-Name-and-Logo-Guidelines'],
          ['US tax: who has to file', 'https://www.irs.gov/individuals/check-if-you-need-to-file-a-tax-return'],
        ]}
      />
    </>
  );
}
