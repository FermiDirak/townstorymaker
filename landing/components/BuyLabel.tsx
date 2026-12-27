import { PRICE } from '../app/price';

/** What every big buy button says. The price is always on it, so nobody is surprised by it later. */
export default function BuyLabel() {
  return <>Build my town <span className="buy-price">{PRICE}</span></>;
}
