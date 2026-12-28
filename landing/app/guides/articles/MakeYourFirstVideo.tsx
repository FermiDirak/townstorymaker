import Image from 'next/image';
import Link from 'next/link';
import Clip from '../../../components/Clip';
import { Chat, Scenes, Sources, Step, Tip } from '../../../components/GuideParts';
import copyPrompt from '../../../public/guides/app/copy-prompt.webp';
import editor from '../../../public/guides/app/editor.webp';

export default function MakeYourFirstVideo() {
  return (
    <>
      <p className="lead">That video started as about 120 words and a chat with an AI. No drawing. No animating. No editing app.</p>
      <p>You need a Mac or a Windows PC, <Link href="/#buy">our app</Link> and an AI app. <Link href="/guides/what-you-need">Here’s what that costs.</Link></p>

      <Step number={1} title="Think of a dumb law">
        <p className="fill-in">In this town, it’s illegal to <span>______</span>.</p>
        <p>Sneeze. Wave back. Own two spoons. The dumber, the better.</p>
        <p>Can’t think of one? Skip this. The AI will give you five.</p>
      </Step>

      <Step number={2} title="Put it in the app">
        <p>Open TownStoryMaker and click <strong>New project</strong>. In <strong>Write the script</strong>, type your law and click <strong>Copy prompt</strong>.</p>
        <Image src={copyPrompt} alt="The app’s Instructions tab, with blanks for your law and a blue Copy prompt button under them" sizes="(max-width: 760px) 92vw, 720px" />
        <p>Paste it into ChatGPT, or any AI chat. Send.</p>
      </Step>

      <Step number={3} title="Pick a story">
        <Chat
          messages={[
            { from: 'ai', text: 'Here are five ideas. 1: In this town, it’s illegal to say goodbye. 2: In this town, everyone gets one spoon…' },
            { from: 'you', text: '1. but make the ending sad' },
            { from: 'ai', text: 'Done. Want to read it?' },
          ]}
        />
        <p>Keep changing it until you’d send it to a friend. The good ones go like this:</p>
        <Scenes
          scenes={[
            { clip: 'law', alt: 'A no umbrellas sign in the rain', title: 'The law', text: '“Umbrellas are illegal.”' },
            { clip: 'thank-you', alt: 'A soaked kid throws their arms up and smiles', title: 'It’s bad', text: '“You get wet, and you say thank you.”' },
            { clip: 'found-it', alt: 'A boy holds a red umbrella and panics', title: 'Uh-oh', text: 'He finds one in Grandma’s closet.' },
            { clip: 'knock', alt: 'The Mayor stands at the door, soaking wet', title: 'It gets worse', text: 'The Mayor knocks.' },
            { clip: 'twist', alt: 'The Mayor confesses, and Grandma gasps', title: 'The twist', text: 'It was never about umbrellas.' },
          ]}
        />
      </Step>

      <Step number={4} title="Hand it over and walk away">
        <Clip name="built" alt="Houses and trees pop up along an empty street while a robot watches" isWide />
        <p>Tell the chat “it’s finished” and copy your script. Paste it into the app, then send the message it gives you to your AI agent. <Link href="/guides/first-ai-agent">Never used one? Start here.</Link></p>
        <p>The agent builds the town, the people and every shot. It takes a while, so leave both apps open and go eat something.</p>
      </Step>

      <Step number={5} title="Boss it around">
        <p>Watch your video. Pause on anything weird. Say what’s wrong, like you’re texting.</p>
        <Image src={editor} alt="The app’s Editor tab, with the video on the left, the script on the right and every shot along the bottom" sizes="(max-width: 760px) 92vw, 720px" />
        <Chat
          label="Things you can say"
          messages={[
            { from: 'you', text: 'the mayor should look angrier here' },
            { from: 'you', text: 'this goes by too fast' },
            { from: 'you', text: 'make this part funnier' },
          ]}
        />
        <p>Narrator sounds like a robot? <Link href="/guides/what-you-need">Fish Audio’s free voice</Link> sounds like a person.</p>
      </Step>

      <Step number={6} title="Export. Post. Act normal.">
        <Clip name="famous" alt="The whole town takes a bow on a stage" isWide />
        <p>Click <strong>Exports</strong>, then <strong>Export video</strong>, and you get a video that’s the right shape for TikTok, Reels and Shorts. <Link href="/guides/post-your-video">Get it on your phone.</Link></p>
        <Tip>
          <strong>Two things that can bite you.</strong>
          <ul>
            <li>Most songs you know are copyrighted. Turning one into an MP3 doesn’t change that.</li>
            <li>If an AI voice sounds real, turn on the AI label when you post to TikTok or Instagram.</li>
          </ul>
        </Tip>
      </Step>

      <Sources
        checked="December 2026"
        links={[
          ['TikTok’s AI label rules', 'https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content'],
          ['Instagram’s AI label rules', 'https://help.instagram.com/761121959519495/?cms_platform=iphone-app'],
          ['YouTube’s AI label rules', 'https://support.google.com/youtube/answer/14328491'],
          ['Apple’s AirDrop help', 'https://support.apple.com/en-us/102538'],
        ]}
      />
    </>
  );
}
