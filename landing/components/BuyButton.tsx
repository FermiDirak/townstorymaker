'use client';

import { useState } from 'react';
import { CHECKOUT_URL } from '../app/price';

export default function BuyButton({ children }: { children: string }) {
  const [isExplaining, setIsExplaining] = useState(false);
  if (CHECKOUT_URL) return <a className="buy" href={CHECKOUT_URL}>{children}</a>;
  return (
    <span className="buy-wrap">
      <button type="button" className="buy" onClick={() => setIsExplaining(true)}>{children}</button>
      <span role="status" className="buy-note">{isExplaining && 'The shop isn’t open yet. Check back soon.'}</span>
    </span>
  );
}
