'use client';

import { useState } from 'react';

const checkoutURL = process.env.NEXT_PUBLIC_CHECKOUT_URL;

export default function BuyButton({ children }: { children: string }) {
  const [isExplaining, setIsExplaining] = useState(false);
  if (checkoutURL) return <a className="buy" href={checkoutURL}>{children}</a>;
  return (
    <span className="buy-wrap">
      <button type="button" className="buy" onClick={() => setIsExplaining(true)}>{children}</button>
      <span role="status" className="buy-note">{isExplaining && 'The shop isn’t open yet. Check back soon.'}</span>
    </span>
  );
}
