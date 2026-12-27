import downloadEmail from './downloadEmail';

const FROM = 'TownStoryMaker <hello@townstorymaker.com>';

/** Emails a buyer the address of their download page, in case they lose it. */
export default async function sendDownloadEmail(to: string, sessionId: string): Promise<void> {
  const page = new URL('/download', process.env.NEXT_PUBLIC_SITE_URL);
  page.searchParams.set('session', sessionId);
  const order = sessionId.slice(-6).toUpperCase();
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      // Stripe can tell us about the same order twice. Resend only sends the first email.
      'Idempotency-Key': `download/${sessionId}`,
    },
    body: JSON.stringify({
      from: FROM,
      to: [to],
      // Gmail groups emails with the same subject, and hides whatever repeats. The order number keeps each one apart.
      subject: `Your TownStoryMaker download (order ${order})`,
      headers: { 'X-Entity-Ref-ID': sessionId },
      ...downloadEmail(page.href, order),
    }),
  });
  if (!response.ok) throw new Error(`Resend answered ${response.status}: ${await response.text()}`);
}
