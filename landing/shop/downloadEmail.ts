const INK = '#14151a';
const YELLOW = '#ffd93b';
const PAPER = '#fbf6e6';
const BLUE = '#2c5a87';
const FONT = "Nunito, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

/** Email apps ignore most modern CSS, so this is laid out with tables and inline styles. */
const TABLE = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';

function step(number: number, title: string, detail: string): string {
  return `<tr>
              <td width="34" valign="top" style="padding: 0 14px 18px 0;">
                <div style="width: 30px; height: 30px; border: 2px solid ${INK}; border-radius: 17px; background: ${YELLOW}; font-size: 16px; line-height: 30px; font-weight: 900; text-align: center;">${number}</div>
              </td>
              <td valign="top" style="padding: 3px 0 18px; font-size: 16px; line-height: 1.5;"><strong style="font-weight: 800;">${title}</strong><br>${detail}</td>
            </tr>`;
}

/** What a buyer gets after they pay, as a web page and as plain text. */
export default function downloadEmail(page: string, order: string): { html: string; text: string } {
  const home = new URL('/', page);
  const guide = new URL('/guides/make-your-first-video', page);
  const picture = new URL('/email/cheering.jpg', page);
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <meta name="color-scheme" content="light">
  <title>Welcome to town!</title>
</head>
<body style="margin: 0; padding: 0; background: ${PAPER};">
  <!-- Inboxes show this next to the subject. -->
  <div style="display: none; max-height: 0; overflow: hidden;">Your app is ready. Open this on your computer.</div>
  <table ${TABLE} style="background: ${PAPER};">
    <tr><td align="center" style="padding: 28px 12px 36px; font-family: ${FONT}; color: ${INK};">
      <a href="${home}" style="color: ${INK}; font-size: 20px; font-weight: 900; text-decoration: none;">TownStoryMaker</a>
      <table ${TABLE} style="max-width: 520px; margin-top: 18px; border: 3px solid ${INK}; border-radius: 20px; border-collapse: separate; overflow: hidden; background: #ffffff;">
        <tr><td>
          <img src="${picture}" alt="The whole town cheering on a stage" width="514" style="display: block; width: 100%; height: auto; border: 0; border-radius: 16px 16px 0 0;">
        </td></tr>
        <tr><td align="center" style="padding: 32px 28px 34px; border-top: 3px solid ${INK}; font-family: ${FONT}; color: ${INK};">
          <h1 style="margin: 0; font-size: 36px; line-height: 1.1; font-weight: 900; letter-spacing: -0.5px;">Welcome to town!</h1>
          <p style="margin: 14px 0 26px; font-size: 18px; line-height: 1.5;">Thanks for buying TownStoryMaker.<br>Everyone’s thrilled. Even the mayor.</p>
          <a href="${page}" style="display: inline-block; padding: 14px 32px; border: 3px solid ${INK}; border-bottom-width: 8px; border-radius: 16px; background: ${YELLOW}; color: ${INK}; font-size: 20px; line-height: 1.2; font-weight: 900; text-decoration: none;">Get your app</a>
        </td></tr>
        <tr><td style="padding: 0 28px 12px; font-family: ${FONT}; color: ${INK};">
          <table ${TABLE} style="border-top: 2px solid #ece6d3;">
            <tr><td colspan="2" style="padding: 26px 0 18px; font-size: 20px; line-height: 1.2; font-weight: 900;">What to do next</td></tr>
            ${step(1, 'Download it on your computer', 'Pick Mac or Windows. The page shows you how to open it.')}
            ${step(2, 'Open the app', 'The Instructions tab shows you what to do.')}
            ${step(3, 'Make your first video', `All you need is a town with a stupid law. <a href="${guide}" style="color: ${BLUE}; font-weight: 700;">Here’s how it works</a>.`)}
          </table>
        </td></tr>
        <tr><td style="padding: 0 28px 30px; font-family: ${FONT}; color: ${INK};">
          <div style="padding: 16px 18px; border-radius: 14px; background: #fff4c2; font-size: 15px; line-height: 1.5;"><strong style="font-weight: 800;">Keep this email.</strong> It’s how you download the app again on a new computer. The link is only for you, and it stops working after a few downloads.</div>
        </td></tr>
      </table>
      <p style="margin: 20px 0 0; font-size: 14px; line-height: 1.5; color: #6b6656;">Order ${order}</p>
    </td></tr>
  </table>
</body>
</html>`;
  const text = `Welcome to town!

Thanks for buying TownStoryMaker. Everyone's thrilled. Even the mayor.

Get your app:
${page}

What to do next
1. Download it on your computer. Pick Mac or Windows. The page shows you how to open it.
2. Open the app. The Instructions tab shows you what to do.
3. Make your first video. Here's how it works: ${guide}

Keep this email. It's how you download the app again on a new computer. The link is only for you, and it stops working after a few downloads.

Order ${order}
`;
  return { html, text };
}
