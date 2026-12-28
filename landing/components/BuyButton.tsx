'use client';

import Link from 'next/link';
import { useId, useRef, type MouseEvent } from 'react';
import { needs } from '../app/buy/copy';
import { CHECKOUT_URL, PRICE } from '../app/price';
import BuyLabel from './BuyLabel';

/** Checks that people have what the app needs, then sends them to the checkout. */
export default function BuyButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = () => dialog.current!.close();
  const closeOutside = ({ target }: MouseEvent) => { if (target === dialog.current) close(); };

  return (
    <>
      <button type="button" className="buy" aria-haspopup="dialog" onClick={() => dialog.current!.showModal()}><BuyLabel /></button>
      {/* The content fills the box, so only a click outside it lands on the dialog itself. */}
      <dialog ref={dialog} className="check" aria-labelledby={titleId} onClick={closeOutside}>
        <div className="check-content">
          <button type="button" className="check-close" aria-label="Close" onClick={close}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
          </button>
          <h2 id={titleId}>Got both of these?</h2>
          <ul>
            {needs.map(({ title, short, link }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{short} <Link href={link.href}>{link.label}</Link></p>
              </li>
            ))}
          </ul>
          {CHECKOUT_URL
            ? <a className="buy" href={CHECKOUT_URL}>Yes, let’s go <span className="buy-price">{PRICE}</span></a>
            : <p>The shop isn’t open yet. Check back soon.</p>}
          <p className="check-refund">Changed your mind? You have 14 days to ask for a <Link href="/refunds">refund</Link>.</p>
        </div>
      </dialog>
    </>
  );
}
