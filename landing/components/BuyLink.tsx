import Link from 'next/link';
import BuyLabel from './BuyLabel';

/** The big buy button everywhere except the buy page, which is where it goes. */
export default function BuyLink() {
  return <Link href="/buy" className="buy"><BuyLabel /></Link>;
}
