import type { Metadata } from 'next';
import Footer from '../../components/Footer';
import TopBar from '../../components/TopBar';
import WindowsHelp from '../../components/WindowsHelp';
import { System } from '../../shop/downloadLink';
import { Purchase, checkPurchase } from '../../shop/purchases';
import { EMAIL } from '../contact';
import { PRICE } from '../price';

export const metadata: Metadata = {
  title: 'Your download',
  robots: { index: false },
  // The address unlocks the download, so don't pass it on to other sites.
  referrer: 'no-referrer',
};

const messages: Record<Exclude<Purchase, Purchase.Ready>, { title: string; text: string }> = {
  [Purchase.Processing]: {
    title: 'Your payment is on its way.',
    text: 'Your bank is still sending it, which can take a few days. We’ll email you when your download is ready.',
  },
  [Purchase.Refunded]: {
    title: 'This order was refunded.',
    text: 'The download is switched off. If you change your mind, you can buy it again.',
  },
  [Purchase.UsedUp]: {
    title: 'This download is used up.',
    text: `It’s been downloaded as many times as one order allows. If you need it again, email ${EMAIL}.`,
  },
  [Purchase.NotFound]: {
    title: 'We can’t find that order.',
    text: 'Open the link in the email we sent you after you paid.',
  },
};

interface DownloadPageProps {
  searchParams: Promise<{ session?: string | string[] }>;
}

export default async function DownloadPage({ searchParams }: DownloadPageProps) {
  const session = String((await searchParams).session ?? '');
  const purchase = await checkPurchase(session);
  const isReady = purchase === Purchase.Ready;
  const { title, text } = isReady
    ? { title: 'Welcome to town!', text: 'Thanks for buying TownStoryMaker. Here’s your app.' }
    : messages[purchase];
  return (
    <>
      <main className="guides">
        <div className="guides-top">
          <TopBar price={PRICE} />
          <div className="guides-title">
            <h1>{title}</h1>
            <p>{text}</p>
            {isReady && (
              <form className="download" action="/download/file" method="post">
                <input type="hidden" name="session" value={session} />
                <button type="submit" name="system" value={System.Mac} className="buy">Download for Mac</button>
                <button type="submit" name="system" value={System.Windows} className="buy">Download for Windows</button>
              </form>
            )}
          </div>
        </div>
        {isReady && (
          <div className="article download-steps">
            <h2>On a Mac</h2>
            <ol>
              <li>Open <strong>TownStorymaker-Studio.dmg</strong> in your Downloads folder.</li>
              <li>Drag the app into <strong>Applications</strong>.</li>
              <li>Open it from Applications. It updates itself from then on.</li>
            </ol>
            <h2>On Windows</h2>
            <ol>
              <li>Open <strong>TownStorymaker-Studio.exe</strong> in your Downloads folder.</li>
              <li>If you see <strong>Windows protected your PC</strong>, click <strong>More info</strong>, then <strong>Run anyway</strong>. Windows shows this for new apps it doesn’t know yet.</li>
              <li>It installs and opens by itself, and it’s in your Start menu from then on. It updates itself too.</li>
            </ol>
            <WindowsHelp />
            <p className="tip"><strong>We’ve emailed you a link to this page.</strong> It’s how you download the app again on a new computer. It’s only for you, and it stops working after a few downloads.</p>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
