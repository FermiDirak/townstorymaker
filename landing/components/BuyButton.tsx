'use client';

import { useState } from 'react';
import { CHECKOUT_URL } from '../app/price';
import BuyLabel from './BuyLabel';

export default function BuyButton() {
  const [isExplaining, setIsExplaining] = useState(false);
  if (CHECKOUT_URL) return <a className="buy" href={CHECKOUT_URL}><BuyLabel /></a>;
  return (
    <span className="buy-wrap">
      <button type="button" className="buy" onClick={() => setIsExplaining(true)}><BuyLabel /></button>
      <span role="status" className="buy-note">{isExplaining && 'The shop isn’t open yet. Check back soon.'}</span>
    </span>
  );
}
