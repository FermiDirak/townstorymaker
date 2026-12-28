import Link from 'next/link';
import { EMAIL } from '../app/contact';

export default function Footer() {
  return (
    <footer>
      <span>TownStoryMaker</span>
      <nav aria-label="Help and policies">
        <Link href="/terms">Terms</Link>
        <Link href="/refunds">Refunds</Link>
        <Link href="/privacy">Privacy</Link>
        <a href={`mailto:${EMAIL}`}>Contact</a>
      </nav>
      <span>Somebody has to make it. Why not you?</span>
    </footer>
  );
}
