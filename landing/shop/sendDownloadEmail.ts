const FROM = 'TownStoryMaker <hello@townstorymaker.com>';

/** Emails a buyer the address of their download page, in case they lose it. */
export default async function sendDownloadEmail(to: string, sessionId: string): Promise<void> {
  const page = new URL('/download', process.env.NEXT_PUBLIC_SITE_URL);
  page.searchParams.set('session', sessionId);
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      // Stripe can tell us about the same order twice. Resend only sends the first email.
      'Idempotency-Key': `download/${sessionId}`,
    },
    body: JSON.stringify({ from: FROM, to: [to], subject: 'Your TownStoryMaker download', html: html(page.href), text: text(page.href) }),
  });
  if (!response.ok) throw new Error(`Resend answered ${response.status}: ${await response.text()}`);
}

const text = (page: string) => `Welcome to town!

Thanks for buying TownStoryMaker. Download it here:
${page}

Keep this email. The link is only for you, and it's how you download the app again on a new Mac.
`;

const html = (page: string) => `<div style="background: #fbf6e6; padding: 24px 12px;">
  <div style="max-width: 480px; margin: 0 auto; background: #ffffff; border: 3px solid #14151a; border-radius: 18px; overflow: hidden; font-family: Nunito, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.6; color: #14151a; text-align: center;">
    <div style="background: #4fb0ea; background-image: linear-gradient(#4fb0ea, #c4e8fa); padding: 26px 20px 22px;">
      <h1 style="font-size: 32px; line-height: 1.2; font-weight: 900; margin: 0;">Welcome to town!</h1>
    </div>
    <img src="${new URL('/guides/make-your-first-video.jpg', page)}" alt="Three townspeople standing in the street" width="480" style="display: block; width: 100%; height: auto; border: 0;">
    <div style="padding: 28px 24px 30px;">
      <p style="font-size: 18px; margin: 0 0 22px;">Thanks for buying TownStoryMaker. Here’s your app.</p>
      <a href="${page}" style="display: inline-block; background: #ffd93b; color: #14151a; font-size: 18px; font-weight: 900; text-decoration: none; padding: 13px 28px; border: 3px solid #14151a; border-bottom-width: 7px; border-radius: 14px;">Get your download</a>
      <p style="font-size: 15px; margin: 26px 0 0;"><strong>Keep this email.</strong> The link is only for you, and it’s how you download the app again on a new Mac.</p>
    </div>
  </div>
</div>`;
