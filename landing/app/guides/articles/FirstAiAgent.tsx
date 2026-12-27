import Link from 'next/link';
import Clip from '../../../components/Clip';
import { Chat, Prompt, Sources, Step, Tip } from '../../../components/GuideParts';

export default function FirstAiAgent() {
  return (
    <>
      <p className="lead">Normal ChatGPT tells you how to do things. An AI agent just does them.</p>
      <div className="versus">
        <Chat
          label="A chatbot"
          messages={[
            { from: 'you', text: 'make me a town' },
            { from: 'ai', text: 'Great idea! First, you’ll need to learn 3D modeling…' },
          ]}
        />
        <Chat
          label="An AI agent"
          messages={[
            { from: 'you', text: 'make me a town' },
            { from: 'ai', text: 'Built it. Want rain?' },
          ]}
        />
      </div>
      <p>It writes the code. You just talk to it.</p>

      <h2>Which one do I get?</h2>
      <div className="extras">
        <div>
          <p className="extras-price">Under 18</p>
          <h3>ChatGPT</h3>
          <p>You need to be 13 or older, and a parent has to say yes. Some countries say older. The agent inside is called Codex, and you can start free.</p>
        </div>
        <div>
          <p className="extras-price">18 or over</p>
          <h3>ChatGPT or Claude</h3>
          <p>Already pay for one? Use that. Claude’s agent is called Claude Code, and it needs a paid plan.</p>
        </div>
      </div>

      <h2>Set it up</h2>
      <Step number={1} title="Get the app on your computer">
        <p><a href="https://chatgpt.com/download">Download ChatGPT</a> or <a href="https://claude.com/download">download Claude</a>, then sign in. They both work on Mac and Windows. The website and the phone app won’t work for this.</p>
      </Step>
      <Step number={2} title="Find the agent">
        <p>In ChatGPT, choose <strong>Codex</strong>. In Claude, choose the <strong>Code</strong> tab, then <strong>Local</strong>.</p>
      </Step>
      <Step number={3} title="Give it an empty folder">
        <p>Make a new folder called <strong>my town</strong> and pick it when you start a chat. The agent works in there.</p>
      </Step>
      <Step number={4} title="Say this">
        <Prompt text="Write five ridiculous laws for a small town. Start each one with “In this town, it’s illegal to”. Save them in a file called laws.txt in this folder, then tell me when it’s done." />
        <p>Now look in the folder. There’s a file in it. You made that by asking.</p>
      </Step>

      <h2>Now ask for something bigger</h2>
      <Clip name="rain" alt="A robot makes it rain on the Mayor, who throws his arms up" isWide />
      <p><Link href="/#buy">TownStoryMaker</Link> gives your agent a whole town to play with, and writes your first message for you. <Link href="/guides/make-your-first-video">Make your first video.</Link></p>

      <h2>When it asks “Can I do this?”</h2>
      <ul className="answers">
        <li><strong>Yes</strong> Working in your video’s folder, or running <em>tsmaker</em>. That’s our app’s helper.</li>
        <li><strong>No</strong> Deleting things you didn’t mention, opening private stuff, or spending money.</li>
        <li><strong>Not sure?</strong> Type “explain that like I’m ten”. Then decide.</li>
      </ul>
      <p>Want it to check with you more? Under the message box, pick <strong>Ask for approval</strong> in ChatGPT, or <strong>Manual</strong> in Claude.</p>
      <Tip><strong>Never paste a password, card number or secret key into the chat.</strong> If it asks for one, stop and get an adult.</Tip>

      <h2>If it gets weird</h2>
      <ul>
        <li><strong>“You’ve hit your limit.”</strong> Wait. It resets, and your work is still there.</li>
        <li><strong>It just stopped.</strong> It may be waiting for your answer. If not, say “keep going”.</li>
        <li><strong>It can’t find your stuff.</strong> Wrong folder. Start a new chat and pick the right one.</li>
        <li><strong>It made it worse.</strong> Say “undo that”.</li>
      </ul>

      <Sources
        checked="December 2026"
        links={[
          ['Setting up Codex', 'https://learn.chatgpt.com/docs/quickstart'],
          ['Codex plans', 'https://learn.chatgpt.com/docs/pricing'],
          ['Codex permissions', 'https://learn.chatgpt.com/docs/permission-modes'],
          ['ChatGPT’s age rule', 'https://openai.com/policies/row-terms-of-use/'],
          ['Setting up Claude Code', 'https://code.claude.com/docs/en/desktop-quickstart'],
          ['Claude’s age rule', 'https://support.claude.com/en/articles/15171100-age-assurance-on-claude'],
          ['Claude’s limits', 'https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work'],
        ]}
      />
    </>
  );
}
