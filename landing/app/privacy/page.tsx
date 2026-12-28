import type { Metadata } from 'next';
import PolicyPage from '../../components/PolicyPage';

export const metadata: Metadata = {
  title: 'Privacy: TownStoryMaker',
  alternates: { types: { 'text/markdown': '/privacy.md' } },
};

export default function Privacy() {
  return (
    <PolicyPage title="Privacy" updated="December 27, 2026">
      <p className="lead">Your videos stay on your computer. We don’t run ads, track you, or sell your information.</p>
      <h2>When you visit this site</h2>
      <p>We don’t use tracking cookies or analytics. Cloudflare, which hosts the site, sees basics such as your IP address, like any web host does.</p>
      <h2>When you buy the app</h2>
      <ul>
        <li><strong>Stripe and Link</strong> take your payment. We can see your name, email, country and what you bought. We never see your full card number.</li>
        <li><strong>Resend</strong> sends the email with your download link, so it gets your email address.</li>
        <li><strong>Cloudflare</strong> stores the app and delivers your download. It also passes on emails you send us.</li>
      </ul>
      <p>We use this to give you the app, help you and handle refunds. Order records are kept as long as tax and accounting rules need.</p>
      <h2>When you use the app</h2>
      <p>You don’t need an account with us, and we never see your scripts or videos. The app contacts us only to look for updates.</p>
      <p>Some things you connect yourself have their own privacy rules: your AI agent, such as ChatGPT or Claude, and Fish Audio if you use its voices. They get what you send them, such as your script. If you add a song from YouTube, the app loads its picture from YouTube.</p>
      <h2>Kids and teens</h2>
      <p>If you’re under 18, ask a parent or guardian before you buy. We don’t knowingly collect information from children under 13. If you think we have some, email us and we’ll delete it.</p>
      <h2>Your information</h2>
      <p>Email us to see, fix or delete what we have about you. We’ll keep only what the law says we must.</p>
    </PolicyPage>
  );
}
