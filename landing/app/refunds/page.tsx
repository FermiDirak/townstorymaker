import type { Metadata } from 'next';
import PolicyPage from '../../components/PolicyPage';

export const metadata: Metadata = {
  title: 'Refunds: TownStoryMaker',
  alternates: { types: { 'text/markdown': '/refunds.md' } },
};

export default function Refunds() {
  return (
    <PolicyPage title="Refunds" updated="December 27, 2026">
      <p className="lead">If the app isn’t for you, ask within 14 days of buying it and you’ll get all your money back.</p>
      <h2>How to ask</h2>
      <ul>
        <li>Email us from the address you bought it with, and include the order number from your download email.</li>
        <li>Or use the support link on your receipt. It comes from Link, the part of Stripe that handles our payments.</li>
      </ul>
      <p>You don’t need a reason, but if something didn’t work, we’d love to know so we can fix it.</p>
      <h2>What happens next</h2>
      <p>The money goes back to the way you paid. Banks often take 5 to 10 days to show it. Your download link stops working, and we ask you to delete the app.</p>
      <p>If the law where you live gives you more time or other rights, you still have those.</p>
    </PolicyPage>
  );
}
