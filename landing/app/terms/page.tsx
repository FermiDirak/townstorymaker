import type { Metadata } from 'next';
import Link from 'next/link';
import PolicyPage from '../../components/PolicyPage';
import { GITHUB_URL } from '../../components/TopBar';
import { PRICE } from '../price';

export const metadata: Metadata = {
  title: 'Terms: TownStoryMaker',
  alternates: { types: { 'text/markdown': '/terms.md' } },
};

export default function Terms() {
  return (
    <PolicyPage title="Terms" updated="December 27, 2026">
      <p className="lead">The rules for buying and using TownStoryMaker, in plain English. By buying the app, you agree to them.</p>
      <h2>What you get</h2>
      <ul>
        <li>You pay {PRICE} once, plus tax in some places. There’s no subscription.</li>
        <li>You get the Mac and Windows apps, for you to use on your own computers.</li>
        <li>Your download link is only for you. It works for a few downloads, so please don’t share it.</li>
        <li>Updates are included while we make them. We can’t promise how long that will be.</li>
      </ul>
      <p>If you’re under 18, get a parent or guardian’s permission first. They need to agree to these terms for you.</p>
      <h2>What else you need</h2>
      <p>The app works with an AI agent, such as ChatGPT or Claude. That’s a separate service with its own price and rules, and so are extras such as Fish Audio. We don’t control them, and they can change.</p>
      <h2>Your videos</h2>
      <p>Your scripts and videos are yours, and you can post them and earn money from them. You’re responsible for what’s in them. Only use music, voices and pictures that you’re allowed to use, and follow the rules of wherever you post.</p>
      <h2>The code</h2>
      <p>The app’s code is <a href={GITHUB_URL}>open source</a> under the MIT License. These terms don’t take away anything that license allows.</p>
      <h2>Payment and refunds</h2>
      <p>Link, which is part of Stripe, sells the app for us. It handles payment, tax and receipts, and its own terms apply at checkout. If you change your mind, see <Link href="/refunds">Refunds</Link>.</p>
      <h2>If something goes wrong</h2>
      <p>We work hard on the app, but we can’t promise it’s free of mistakes or right for everything. As far as the law allows, we provide it as it is, and we won’t owe you more than you paid for it. Nothing here takes away rights the law gives you.</p>
      <h2>Not connected to Roblox</h2>
      <p>TownStoryMaker isn’t made, sponsored or approved by Roblox.</p>
      <h2>Changes</h2>
      <p>If we change these terms, the new ones apply to later purchases.</p>
    </PolicyPage>
  );
}
