'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { PRICE } from '../app/price';
import BuyCheck from './BuyCheck';
import BuyLabel from './BuyLabel';

/** Opens the pop-up that leads to the checkout. The small one goes in the top bar. */
export default function BuyButton({ isSmall = false }: { isSmall?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button type="button" className={isSmall ? 'top-buy' : 'buy'} aria-haspopup="dialog" onClick={() => setIsOpen(true)}>
        {isSmall ? <>Get the app<span> {PRICE}</span></> : <BuyLabel />}
      </button>
      {/* Outside the section, so it doesn't pick up that section's styles. */}
      {isOpen && createPortal(<BuyCheck onClose={() => setIsOpen(false)} />, document.body)}
    </>
  );
}
