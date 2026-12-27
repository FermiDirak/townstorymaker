const problems = [
  {
    title: 'Windows blocked it, and there’s no “Run anyway”',
    text: 'That’s Smart App Control. It blocks new apps it doesn’t know, and it can’t make an exception for just one. Don’t turn it off for us, because it can be hard to turn back on. Use another computer if you can. If not, use the support link on your receipt to ask for a refund.',
  },
  {
    title: 'Your browser says it isn’t commonly downloaded',
    text: 'Open the menu next to the download and choose to keep it. Only do this for the file you got from this page.',
  },
  {
    title: 'Your antivirus removed it',
    text: 'Some antivirus apps don’t trust anything new. If yours lets you, restore the file and allow it. On a family computer, ask whoever set it up.',
  },
  {
    title: 'Your agent can’t reach the app',
    text: 'Open TownStorymaker Studio first. If your agent asks to run “tsmaker” outside its sandbox, say yes. That’s our app’s helper.',
  },
  {
    title: 'The video plays slowly',
    text: 'Plug in your laptop, close other apps, and run Windows Update to get the latest graphics driver. Your exported video is smooth either way.',
  },
];

/** What can go wrong on Windows. Keep it in step with "Windows" in DEVELOPMENT.md. */
export default function WindowsHelp() {
  return (
    <>
      <h2>Windows trouble?</h2>
      {problems.map(({ title, text }) => (
        <details key={title} className="trouble">
          <summary>{title}</summary>
          <p>{text}</p>
        </details>
      ))}
    </>
  );
}
