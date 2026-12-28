import Link from 'next/link';
import { useEffect, useRef, type MouseEvent } from 'react';
import { needs } from '../app/needs';
import { CHECKOUT_URL, PRICE } from '../app/price';

/** Checks that people have what the app needs, then sends them to the checkout. */
export default function BuyCheck({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current!.close();
  // The content fills the box, so only a click outside it lands on the dialog itself.
  const closeOutside = ({ target }: MouseEvent) => { if (target === dialog.current) close(); };

  useEffect(() => { if (!dialog.current!.open) dialog.current!.showModal(); }, []);

  return (
    <dialog ref={dialog} className="check" aria-labelledby="check-title" onClose={onClose} onClick={closeOutside}>
      <div className="check-content">
        <button type="button" className="check-close" aria-label="Close" onClick={close}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
        </button>
        <h2 id="check-title">Let’s get started!</h2>
        <p className="check-lede">Just make sure you have:</p>
        <ul>
          {needs.map(({ title, text, link }) => (
            <li key={title}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>
              <div>
                <h3>{title}</h3>
                <p>{text}{link && <> <Link href={link.href}>{link.label}</Link></>}</p>
              </div>
            </li>
          ))}
        </ul>
        {CHECKOUT_URL
          ? <a className="buy" href={CHECKOUT_URL}>Yep, let’s go <span className="buy-price">{PRICE}</span></a>
          : <p>The shop isn’t open yet. Check back soon.</p>}
        <p className="check-refund">Not for you? Get a <Link href="/refunds">refund</Link> within 14 days.</p>
      </div>
    </dialog>
  );
}
