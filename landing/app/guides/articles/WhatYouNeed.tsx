import Link from 'next/link';
import { Sources, Step } from '../../../components/GuideParts';
import { PRICE } from '../../price';

const receipt = [
  { item: 'TownStoryMaker', note: 'Once. Not a subscription.', price: PRICE },
  { item: 'An AI app', note: 'Free to start, with tight limits', price: '$0.00' },
  { item: 'A voice from Fish Audio', note: 'The free model sounds like a person', price: '$0.00' },
  { item: 'Posting it', note: 'TikTok, Reels, Shorts', price: '$0.00' },
];

export default function WhatYouNeed() {
  return (
    <>
      <div className="receipt">
        <p className="receipt-title">Your first video</p>
        <dl>
          {receipt.map(({ item, note, price }) => (
            <div key={item}>
              <dt>{item}<span>{note}</span></dt>
              <dd>{price}</dd>
            </div>
          ))}
          <div className="receipt-total"><dt>Total</dt><dd>{PRICE}</dd></div>
        </dl>
        <p>You also need a Mac or a Windows PC. Not included. Sorry.</p>
      </div>

      <h2>Two things you might pay for later</h2>
      <div className="extras">
        <div>
          <p className="extras-price">$20 a month</p>
          <h3>More AI</h3>
          <p>The AI does the building. Free ChatGPT may run out before your video’s done. Then you can wait, or pay for a month of Plus.</p>
        </div>
        <div>
          <p className="extras-price">About 6¢ a minute</p>
          <h3>An even better voice</h3>
          <p>Fish Audio’s free model is good enough for most videos. Their paid one acts better. You pay them, not us. Skip their $11-a-month plan. The app doesn’t use it.</p>
        </div>
      </div>

      <h2>Don’t buy anything yet</h2>
      <p>Do it in this order, and you can stop before you’ve spent a cent.</p>
      <Step number={1} title="Check your computer">
        <p>You need a Mac with macOS 13 or later, or a PC with Windows 10 or 11. Only got a phone or a Chromebook? Don’t buy our app. <Link href="/guides/without-roblox-studio">Try one of these instead.</Link></p>
      </Step>
      <Step number={2} title="Try the free AI">
        <p><Link href="/guides/first-ai-agent">Set it up</Link> and ask it for five dumb laws. If that’s fun, keep going.</p>
      </Step>
      <Step number={3} title="Then get the app">
        <p><Link href="/#buy">{PRICE}, once.</Link> Good with computers? It’s <a href="https://github.com/FermiDirak/townstorymaker">open source</a>, so you can build it yourself for free.</p>
      </Step>

      <h2>No surprise bills</h2>
      <ul>
        <li><strong>Monthly plans renew until you cancel.</strong> Cancel at least a day before the date.</li>
        <li><strong>Turn off automatic reload</strong> in ChatGPT’s settings, under Usage. In Claude, it’s called usage credits.</li>
        <li><strong>Start with Fish’s free model.</strong> If you want the paid one, a dollar covers several videos.</li>
      </ul>

      <section className="parents">
        <h2>Hand this bit to your parent</h2>
        <p>Hi. Your kid wants to make a cartoon about a town with a stupid law. They write it, an AI app builds it, and our app plays it and saves the video. Our app doesn’t post anything.</p>
        <ul>
          <li><strong>Ages.</strong> ChatGPT is 13 and up, older in some countries, with your permission under 18. Claude is adults only, and its terms don’t allow shared accounts. Fish Audio needs your permission under 18.</li>
          <li><strong>What the AI can touch.</strong> Files on the computer, so give it only the video’s folder. You can set it to ask before it does things.</li>
          <li><strong>What it sees.</strong> The chat and the story go to the AI’s company. Keep real names, schools and addresses out. You can turn off training on your chats in its settings.</li>
          <li><strong>The card.</strong> Keep it. If they need a month of AI, you press the button.</li>
        </ul>
      </section>

      <p>Want to earn money from your videos? Fish’s free voices are for personal use only. Pay for the voice, and pick one marked “Safe to use”.</p>
      <p>Prices are in US dollars, before tax, and vary by country.</p>

      <Sources
        checked="December 2026"
        links={[
          ['ChatGPT plans', 'https://chatgpt.com/pricing/'],
          ['ChatGPT’s age rule', 'https://openai.com/policies/row-terms-of-use/'],
          ['ChatGPT automatic reload', 'https://help.openai.com/en/articles/12642688-using-credits-for-flexible-usage-in-chatgpt-personal-plans'],
          ['ChatGPT and your data', 'https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance'],
          ['Claude plans', 'https://claude.com/pricing'],
          ['Claude’s terms', 'https://www.anthropic.com/legal/consumer-terms'],
          ['Claude usage credits', 'https://support.claude.com/en/articles/12429409-manage-usage-credits-for-paid-claude-plans'],
          ['Fish Audio voice prices', 'https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits'],
          ['Fish Audio plans', 'https://fish.audio/plan/'],
          ['Fish Audio’s terms', 'https://fish.audio/terms/'],
        ]}
      />
    </>
  );
}
