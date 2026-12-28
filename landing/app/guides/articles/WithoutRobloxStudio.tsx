import Link from 'next/link';
import Clip from '../../../components/Clip';
import { Scenes, Sources } from '../../../components/GuideParts';
import { PRICE } from '../../price';

const lines = [
  { clip: 'soaking', alt: 'The Mayor stands in the doorway, dripping', line: 'It was the Mayor, soaking wet.' },
  { clip: 'found-it', alt: 'A boy holds a red umbrella, eyes wide', line: 'When I found an umbrella in my grandma’s closet, my hands started shaking.' },
  { clip: 'sitting', alt: 'A smug boy sits on the only chair in town', line: 'It’s illegal to sit down. Except for me.' },
];

export default function WithoutRobloxStudio() {
  return (
    <>
      <p className="lead">You can learn to move every arm and leg by hand. Or you can type a sentence.</p>
      <p>These are real lines from our scripts, and the shots an AI built from them:</p>
      <div className="pairs">
        {lines.map(({ clip, alt, line }) => (
          <div key={clip}>
            <p className="bubble bubble-you">{line}</p>
            <Clip name={clip} alt={alt} />
          </div>
        ))}
      </div>

      <h2>Three ways to do it</h2>
      <div className="ways">
        <section className="way way-ours">
          <p className="way-tag">Easy</p>
          <h3>TownStoryMaker and an AI app</h3>
          <p>You chat. The AI builds a real 3D town, and you tell it what to change.</p>
          <p><strong>Pick it if</strong> you want the same characters every time, or more than one video.</p>
          <p><strong>The catch:</strong> you need a Mac or a Windows PC, and <Link href="/#buy">it’s {PRICE}</Link>. The AI is separate.</p>
        </section>
        <section className="way">
          <p className="way-tag">Easy</p>
          <h3>AI video makers</h3>
          <p>You type a prompt and get a clip. Oakgen, Clippie and Fliki all do this.</p>
          <p><strong>Pick it if</strong> you only have a phone or a Chromebook, or you just want one quick clip.</p>
          <p><strong>The catch:</strong> your character’s face can change between clips, and do-overs can use up paid credits.</p>
        </section>
        <section className="way way-hard">
          <p className="way-tag">Hard</p>
          <h3>Roblox Studio or Blender</h3>
          <p>You pose every arm, leg and head yourself, moment by moment.</p>
          <p><strong>Pick it if</strong> you want to become an animator, or star your own Roblox avatar.</p>
          <p><strong>The catch:</strong> you have to learn it first. They’re both free, though.</p>
        </section>
      </div>

      <h2>Same Mayor. Every time.</h2>
      <p>In our app, he’s a 3D model, not a new drawing in every clip. Same hat, same mustache, same grudge.</p>
      <Scenes
        scenes={[
          { clip: 'the-rule', alt: 'The Mayor holds a sign that says no umbrellas', title: 'Angry', text: 'He made the rule.' },
          { clip: 'no-left', alt: 'The Mayor stands by a no left turn sign with his arms crossed', title: 'Angry again', text: 'Different video. Same guy.' },
          { clip: 'under-it', alt: 'The Mayor holds a red umbrella over Grandma', title: 'In love', text: 'It’s complicated.' },
        ]}
      />
      <p>Don’t like one shot? Change that one. The rest stays put.</p>

      <h2>Can you even use Roblox stuff?</h2>
      <p>Make it Roblox-<em>style</em>. Invent your own character, and leave out the Roblox logo and other people’s characters. If your channel name has “Roblox” or “Blox” in it, say you’re not connected to them. They ask for that.</p>

      <Sources
        checked="December 2026"
        links={[
          ['Oakgen’s guide', 'https://oakgen.ai/blog/in-this-town-roblox-meme-ai-video'],
          ['Clippie’s guide', 'https://clippie.ai/blog/how-to-make-in-this-town-video-ai'],
          ['Fliki’s guide', 'https://fliki.ai/blog/how-to-make-roblox-story-videos'],
          ['Roblox Studio', 'https://create.roblox.com/docs/studio/setup'],
          ['Animating in Roblox Studio', 'https://create.roblox.com/docs/animation/editor'],
          ['Blender', 'https://github.com/blender/blender'],
          ['Roblox’s brand rules', 'https://devforum.roblox.com/t/update-to-roblox-licensing-program-brand-guidelines/1843674'],
        ]}
      />
    </>
  );
}
