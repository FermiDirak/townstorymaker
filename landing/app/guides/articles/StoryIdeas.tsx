import Link from 'next/link';
import Clip from '../../../components/Clip';
import CopyButton from '../../../components/CopyButton';
import { MarkdownOnly, WebOnly } from '../../../components/GuideParts';
import styles from './StoryIdeas.module.css';

interface Idea {
  /** Follows “In this town, ”. */
  law: string;
  /** What happens next. */
  then: string;
  /** A favorite, shown across the whole row. Keep an even number of small ones between them. */
  isBig?: boolean;
  clip?: { name: string; alt: string; isWide?: boolean };
}

const groups: { id: string; title: string; ideas: Idea[] }[] = [
  {
    id: 'funny',
    title: 'Funny',
    ideas: [
      { law: 'the judge is a goose.', then: 'I’ve been found guilty of having bread.', isBig: true, clip: { name: 'bread', alt: 'A boy hurries down the street, hugging a loaf of bread' } },
      { law: 'dogs can vote.', then: 'That’s how we got Mayor Biscuit.' },
      { law: 'there can only be one Kevin.', then: 'The new kid just told us his name.' },
      { law: 'the first kid on the bus has to drive it.', then: 'We all walk really slowly.' },
      { law: 'it’s illegal to lose a staring contest.', then: 'The Mayor’s cat has put nine people in jail.' },
      { law: 'if you push a door that says pull, you have to move away.', then: 'We’re down to six people.', isBig: true },
      { law: 'pigeons always cross first.', then: 'I’ve been at this crosswalk since Tuesday.' },
      { law: 'everyone gets one door slam a year.', then: 'I’m saving mine for my sister.' },
      { law: 'whoever has the tallest hat is Mayor.', then: 'This year’s winner can’t fit indoors.' },
      { law: 'the Mayor’s lawn is private.', then: 'It gets bigger every night. This morning it was in my bedroom.' },
      { law: 'you wear your tenth birthday outfit for life.', then: 'Our doctor is a hot dog.', isBig: true },
    ],
  },
  {
    id: 'creepy',
    title: 'Creepy',
    ideas: [
      { law: 'nobody lives in the house on the corner.', then: 'He’d like us to stop saying that.', isBig: true, clip: { name: 'mayor-window', alt: 'A man in a top hat watches the rain from his window' } },
      { law: 'nobody plays hide-and-seek after dark.', then: 'Last night, four of us hid. I found five.' },
      { law: 'when the ice cream truck comes at midnight, you stay in bed.', then: 'My brother came back with two cones.' },
      { law: 'the park phone rings at noon, and nobody picks up.', then: 'Today I did. It was me.' },
      { law: 'nobody gets on the first bus.', then: 'Today it had my name on the front.' },
      { law: 'it’s illegal to build a snowman facing your house.', then: 'I didn’t build this one.', isBig: true },
      { law: 'if you find a glove, you leave it there.', then: 'This one’s still warm.' },
      { law: 'one house gets a letter every midnight.', then: 'Ours says “Not tonight.”' },
      { law: 'you never look at the Mayor’s portrait twice.', then: 'The second time, it was wearing my jacket.' },
      { law: 'lost posters come down after a week.', then: 'There’s a new one with my face on it. My dog put it up.' },
    ],
  },
  {
    id: 'real',
    title: 'Too real',
    ideas: [
      { law: '“we’ll see” counts as a yes.', then: 'I own a horse now.', isBig: true },
      { law: 'if you call your teacher Mom, she has to adopt you.', then: 'Mrs. Park has 31 kids.' },
      { law: 'everyone gets one “I’m fine” a year.', then: 'Mom used hers at breakfast.' },
      { law: 'if one kid fails the group project, you all go to jail.', then: 'Tyler says his part is “basically done.”' },
      { law: 'the oldest kid is in charge when Mom’s out.', then: 'She’s been gone ten minutes. My sister has a flag.' },
      { law: 'saying “I’m bored” counts as volunteering.', then: 'I drive the garbage truck now.' },
      { law: '“five more minutes” has to mean five minutes.', then: 'Dad said it in a hardware store. We visit him on Sundays.' },
      { law: 'putting back an empty milk carton is a crime.', then: 'The fingerprints are Grandma’s.', isBig: true, clip: { name: 'grandma', alt: 'Grandma stands in the street and folds her arms', isWide: true } },
      { law: 'nobody leaves until the moms finish talking.', then: 'I’ve had two birthdays in this parking lot.' },
      { law: 'it’s illegal to use Mom’s good scissors.', then: 'I just wanted to open some chips.' },
      { law: 'your screen time goes on a billboard.', then: 'Dad’s is higher than mine.' },
      { law: 'the nice living room is only for guests.', then: 'I’m fourteen. I’ve never been inside.' },
    ],
  },
  {
    id: 'sad',
    title: 'Sad',
    ideas: [
      { law: 'you leave the door open for anyone who said they’d be back.', then: 'It’s been raining in our hall since March.', isBig: true, clip: { name: 'open-door', alt: 'Rain falls outside an open door, with a red umbrella leaning beside it' } },
      { law: 'every family gets one photo.', then: 'Mom isn’t in ours. She took it.' },
      { law: 'you can keep one voicemail forever.', then: 'Mine is Grandpa trying to hang up.' },
      { law: 'when someone moves away, we keep their porch light on.', then: 'Our street is very bright now.' },
      { law: 'when a shop closes, nobody mentions it.', then: 'Dad still goes to open ours every morning.' },
      { law: 'you hand in your teddy bear when you turn twelve.', then: 'Mine was waiting by the door with his coat on.', isBig: true },
      { law: 'once a year, you get ten minutes with someone you miss.', then: 'Grandma spends hers doing the dishes with Grandpa.' },
      { law: 'every mom calls her kid home at six.', then: 'Nobody calls me. So Mrs. Chen started yelling two names.' },
      { law: 'nobody tells the dog at the station.', then: 'We just take turns getting off the train.', isBig: true },
    ],
  },
  {
    id: 'magic',
    title: 'Okay, I’d live there',
    ideas: [
      { law: 'gravity takes your birthday off.', then: 'Happy 80th, Grandma.', isBig: true, clip: { name: 'flying-grandma', alt: 'Grandma flies over the street while two neighbors watch', isWide: true } },
      { law: 'pets can talk for one minute a year.', then: 'My cat brought notes.' },
      { law: 'every lie adds a floor to your house.', then: 'The Mayor lives in a skyscraper.' },
      { law: 'lost socks come home on May 1.', then: 'Mine brought a suitcase.' },
      { law: 'the braver you are, the taller you get.', then: 'The tallest person here is five.' },
      { law: 'all the houses swap places at midnight.', then: 'I woke up next door to school. I was still late.' },
      { law: 'if you say something nice about someone, a flower grows in their yard.', then: 'I got one. Who was it?' },
      { law: 'chalk drawings are real until it rains.', then: 'I drew a dog. It’s getting cloudy.', isBig: true },
    ],
  },
];

function IdeaCard({ number, idea: { law, then, isBig, clip } }: { number: number; idea: Idea }) {
  const text = `In this town, ${law}`;
  const look = clip ? (clip.isWide ? styles.wide : styles.tall) : '';
  return (
    <li value={number} className={`${styles.card} ${isBig ? styles.big : ''} ${look}`}>
      <MarkdownOnly>{text} {then}</MarkdownOnly>
      <WebOnly>
        {clip && <Clip {...clip} />}
        <div className={styles.words}>
          <span className={styles.number}>{number}</span>
          {/* The small ones skip the words they all share. */}
          <p className={styles.law}>{isBig ? text : law.replace(/[a-z]/, (letter) => letter.toUpperCase())}</p>
          <p className={styles.then}>{then}</p>
          <div className={styles.copy}><CopyButton text={`${text} ${then}`} label={`idea ${number}`} /></div>
        </div>
      </WebOnly>
    </li>
  );
}

export default function StoryIdeas() {
  let number = 0;
  return (
    <>
      <p className="lead">Take one. Change it, wreck it, make it yours.</p>
      <WebOnly><p>They all start with “In this town”. We left it off the small ones so you don’t have to read it 50 times. <strong>Copy</strong> puts it back.</p></WebOnly>
      <nav className={styles.jump} aria-label="Kinds of ideas">
        {groups.map(({ id, title }) => <a key={id} href={`#${id}`} className={styles[id]}>{title}</a>)}
      </nav>

      {groups.map(({ id, title, ideas }) => (
        <section key={id} id={id} className={`${styles.group} ${styles[id]}`}>
          <h2>{title}</h2>
          <ol className={styles.cards}>
            {ideas.map((idea) => {
              number += 1;
              return <IdeaCard key={idea.law} number={number} idea={idea} />;
            })}
          </ol>
        </section>
      ))}

      <h2>Stuck between two?</h2>
      <ul className="answers">
        <li><strong>Who has it worst?</strong> That’s who tells the story. Pick the law that ruins somebody’s whole week.</li>
        <li><strong>Why does the law exist?</strong> If you just thought of a secret reason, stop looking. That’s the one.</li>
      </ul>
      <p>Got it? <Link href="/guides/script-template">Drop it into the script template.</Link></p>
    </>
  );
}
