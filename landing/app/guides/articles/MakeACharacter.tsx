import Image from 'next/image';
import Link from 'next/link';
import Clip from '../../../components/Clip';
import CopyButton from '../../../components/CopyButton';
import { Chat, Prompt, WebOnly } from '../../../components/GuideParts';
import styles from './MakeACharacter.module.css';

const steps = [
  { picture: 'nobody-plain', alt: 'A man in a gray hoodie and gray pants, with gray hair', title: 'Nobody', text: 'You’ve already forgotten him.' },
  { picture: 'nobody-color', alt: 'The same man in a bright orange hoodie and jeans', title: 'One loud color', text: 'Now you can find him in a crowd.' },
  { picture: 'nobody-hair', alt: 'The same man with an enormous cloud of curly red hair', title: 'One shape', text: 'Now you’d know his shadow.' },
  { picture: 'nobody-beanie', alt: 'The same man in a big green knitted hat with a pom-pom, and round glasses, with his arms crossed', title: 'One weird thing', text: 'It’s July. He won’t take the hat off.' },
];

interface Person {
  name: string;
  look: string;
  /** The detail that hints at a story. */
  odd: string;
  picture: string;
  alt: string;
}

const people: Person[] = [
  {
    name: 'The bus driver',
    look: 'Purple uniform, flat cap, bright yellow flippers.',
    odd: 'Nobody rides to the last stop.',
    picture: 'cast-bus-driver',
    alt: 'A worried bus driver in purple and a flat cap, wearing big yellow flippers',
  },
  {
    name: 'The new kid',
    look: 'Kid-sized. Hot pink hoodie, and a green backpack taller than they are.',
    odd: 'In class, the backpack raised its hand.',
    picture: 'cast-new-kid',
    alt: 'A small kid in a pink hood, in front of a giant green backpack with one arm in the air',
  },
  {
    name: 'The police chief',
    look: 'Kid-sized. Bright blue uniform, tall hat, enormous brown mustache.',
    odd: 'The mustache fell off in March. We all agreed not to bring it up.',
    picture: 'cast-police-chief',
    alt: 'A short, angry police chief in blue, with a tall helmet and a huge mustache',
  },
  {
    name: 'The lifeguard',
    look: 'All red. White cap and a striped float around the waist.',
    odd: 'We don’t have a pool. She says that’s why it’s going so well.',
    picture: 'cast-lifeguard',
    alt: 'A cheerful lifeguard in red, with a striped float around her waist and her arms up',
  },
  {
    name: 'The school janitor',
    look: 'Teal overalls, a mop, a gold crown.',
    odd: 'It was in the lost and found. Nobody came for it, so now he’s king.',
    picture: 'cast-crown',
    alt: 'A smug janitor in teal overalls and a gold crown, holding a mop',
  },
  {
    name: 'The librarian',
    look: 'Mustard suit, tall black bun, round glasses, a megaphone.',
    odd: 'She’s never used it. Every year, she changes the batteries.',
    picture: 'cast-librarian',
    alt: 'A librarian in a mustard suit with a tall black bun, holding a megaphone',
  },
  {
    name: 'The brothers',
    look: 'Two men in lime green, sharing one very long red scarf.',
    odd: 'They haven’t spoken since 1998.',
    picture: 'cast-brothers',
    alt: 'Two angry men in lime green, joined by one red scarf',
  },
  {
    name: 'The man at the bus stop',
    look: 'White suit, white top hat, an ice cream in each hand.',
    odd: 'He eats one. He watches the other one melt.',
    picture: 'cast-bus-stop',
    alt: 'A happy man in a white suit and top hat. One of his ice creams is melting',
  },
];

const prompt = `Make a character for my video.

Who they are: [the mail carrier]
Height: [tall, normal or kid-sized]
One loud color: [orange]. Nobody else in town wears it.
One shape: [a huge round hat]
One weird thing: [only one shoe]

Keep everything else plain. Then stand them next to everyone else in my story and show me a picture, once in daylight and once at night. If any two would look alike as shadows, tell me who to change.`;

export default function MakeACharacter() {
  return (
    <>
      <p className="lead">People will see your character for about a second. On a phone. While brushing their teeth.</p>
      <p>So skip the tiny details. You need three things.</p>

      <h2>Watch a nobody become somebody</h2>
      <div className={styles.evolution}>
        {steps.map(({ picture, alt, title, text }) => (
          <div key={picture}>
            <Image src={`/guides/pics/${picture}.jpg`} alt={alt} width={540} height={960} sizes="(max-width: 600px) 45vw, 170px" />
            <strong>{title}</strong>
            <span>{text}</span>
          </div>
        ))}
      </div>
      <p>Fine, he got glasses too. And new shoes, back in the second picture. You didn’t check.</p>

      <h2>Now squint</h2>
      <p>If your people were shadows, could you still tell who’s who?</p>
      <div className={styles.squint}>
        <div className={styles.pair}>
          <div>
            <div className={styles.blur}><Image src="/guides/pics/fix-same-bad.jpg" alt="Three people with the same height, hair and yellow jacket" width={540} height={960} sizes="(max-width: 760px) 42vw, 335px" /></div>
            <strong>Which one’s the Mayor?</strong>
          </div>
          <div>
            <div className={styles.blur}><Image src="/guides/pics/fix-same-good.jpg" alt="A woman in purple with a bun, a tall man in green with a top hat, and a small kid in orange stripes" width={540} height={960} sizes="(max-width: 760px) 42vw, 335px" /></div>
            <strong>Okay, now which one?</strong>
          </div>
        </div>
        <WebOnly><label><input type="checkbox" />Stop squinting</label></WebOnly>
      </div>
      <p>Mix up the heights, the hats and the colors. Hair counts as a hat.</p>

      <h2>Save one color for your star</h2>
      <Clip name="lineup" alt="Five townspeople in a row. Only the boy in the middle wears yellow" isWide />
      <p>Five people, one yellow jacket. You know whose story it is. Nobody else gets to wear yellow, not even in the background.</p>
      <p>Our cast wears clothes and hair that we added. In the app, people start out plainer, with square heads and solid colors. Want this look? Give your agent your own clothes pictures and hair models, and ask for the “classic” style.</p>

      <h2>Steal one of these</h2>
      <p>Each one has a color, a shape and a weird thing you’ll want explained. Copy one and send it to <Link href="/guides/first-coding-agent">your agent</Link>.</p>
      <div className={styles.cast}>
        {people.map(({ name, look, odd, picture, alt }) => (
          <div key={name} className={styles.card}>
            <div className={styles.portrait}>
              <Image src={`/guides/pics/${picture}.jpg`} alt={alt} width={480} height={720} sizes="(max-width: 600px) 42vw, 170px" />
            </div>
            <div className={styles.words}>
              <h3>{name}</h3>
              <p>{look}</p>
              <p className={styles.odd}>{odd}</p>
              <CopyButton text={`Make a character for my video: ${name.replace('The', 'the')}. ${look} Keep everything else plain. For the story: ${odd}`} label={name} />
            </div>
          </div>
        ))}
      </div>
      <p>Don’t explain the weird thing right away. It might be <Link href="/guides/twist-ending">your twist</Link>.</p>

      <h2>Or make your own</h2>
      <p>Swap out everything in the brackets.</p>
      <Prompt text={prompt} />

      <h2>Changed your mind? Say so</h2>
      <Chat
        messages={[
          { from: 'you', text: 'give him a taller hat' },
          { from: 'ai', text: 'Done. It’s taller in every shot he’s in.' },
          { from: 'you', text: 'taller' },
          { from: 'ai', text: 'He no longer fits through his front door.' },
          { from: 'you', text: 'perfect' },
        ]}
      />
      <p>You change him once, and he changes everywhere. In our app, the <strong>Assets</strong> tab lets you spin him around and copy a message for changing him.</p>
      <p>Looks great, feels nothing? <Link href="/guides/reaction-faces">Give him a face.</Link></p>
    </>
  );
}
