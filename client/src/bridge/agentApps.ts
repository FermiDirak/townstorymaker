export interface AgentTip {
  title: string;
  text: string;
  link?: { label: string; url: string };
  /** The last day of an offer, such as '2026-12-31'. The tip is hidden after it. */
  lastDay?: string;
}

export interface AgentApp {
  /** The name people know, shown on its tab. */
  name: string;
  url: string;
  summary: string;
  /** Something worth pointing out, such as an offer. */
  tip?: AgentTip;
  /** The first setup step, which links to `url`. */
  installStep: string;
  /** The setup steps after installing. */
  setupSteps: string[];
  /** How to open a project in it. */
  projectSteps: string[];
}

/** Apps that can work with files on the user's computer. Checked against each company's site in December 2026. */
export const agentApps: AgentApp[] = [
  {
    name: 'Gemini',
    url: 'https://antigravity.google/download',
    summary: 'Made by Google. The app that makes your video is called Antigravity. It’s separate from the regular Gemini app.',
    tip: {
      title: 'In college in the US?',
      text: 'Get Google AI Pro free for a year, so your agent can do more work. Sign up by December 31, 2026. After the year, it’s $19.99 a month unless you cancel.',
      link: { label: 'See the student offer', url: 'https://gemini.google/students/' },
      lastDay: '2026-12-31',
    },
    installStep: 'Install Antigravity',
    setupSteps: ['Open it and sign in with your Google account. If you have a Google AI plan, use the account it’s on.'],
    projectSteps: ['Open Antigravity and click New Project in the left sidebar. It looks like a folder with a plus sign.', 'Click Add Folder, pick your project’s folder, then click Create.', 'If it asks you to choose a mode, pick Local mode.'],
  },
  {
    name: 'ChatGPT',
    url: 'https://chatgpt.com/download',
    summary: 'Made by OpenAI. The part that makes your video is called Codex, and it’s inside the ChatGPT app.',
    installStep: 'Install the ChatGPT app',
    setupSteps: ['Open it and sign in, or make an account.', 'Look for Codex in the sidebar. If it’s not there, update the app.'],
    projectSteps: ['Open the ChatGPT app and choose Codex in the sidebar.', 'Open your project’s folder there.', 'Start a new chat.'],
  },
  {
    name: 'Claude',
    url: 'https://claude.com/download',
    summary: 'Made by Anthropic. The part that makes your video is called Claude Code, and it’s inside the Claude app.',
    installStep: 'Install the Claude app',
    setupSteps: ['Open it and sign in.', 'Look for the Code tab at the top of the sidebar.'],
    projectSteps: ['Open the Claude app and click the Code tab at the top of the sidebar.', 'In the row under the message box, click the first button and choose the top one under Local.', 'Click the folder button next to it, choose Open folder…, and pick your project’s folder.'],
  },
];
