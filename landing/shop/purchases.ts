import Stripe from 'stripe';

/** Enough for a new computer or two. It stops a shared link from working for everyone. */
const MAX_DOWNLOADS = 5;
/** Set on the payment link, so payments for anything else can't unlock the app. */
const APP = 'townstorymaker-studio';

export enum Purchase {
  Ready = 'ready',
  /** Some banks take a few days. */
  Processing = 'processing',
  Refunded = 'refunded',
  UsedUp = 'usedUp',
  NotFound = 'notFound',
}

const stripe = () => new Stripe(process.env.STRIPE_SECRET_KEY!);

const downloads = (session: Stripe.Checkout.Session) => Number(session.metadata?.downloads ?? 0);

async function findSession(id: string): Promise<Stripe.Checkout.Session | null> {
  if (!/^cs_\w+$/.test(id)) return null;
  try {
    const session = await stripe().checkout.sessions.retrieve(id, { expand: ['payment_intent.latest_charge'] });
    return session.metadata?.app === APP && session.status === 'complete' ? session : null;
  } catch (error) {
    if (error instanceof Stripe.errors.StripeInvalidRequestError) return null;
    throw error;
  }
}

function describe(session: Stripe.Checkout.Session | null): Purchase {
  if (!session) return Purchase.NotFound;
  if (session.payment_status === 'unpaid') return Purchase.Processing;
  // Stripe only fills in the details of a payment when there was something to pay.
  const payment = session.payment_intent as Stripe.PaymentIntent | null;
  const charge = payment?.latest_charge as Stripe.Charge | null | undefined;
  if (charge?.refunded || charge?.disputed) return Purchase.Refunded;
  return downloads(session) < MAX_DOWNLOADS ? Purchase.Ready : Purchase.UsedUp;
}

export async function checkPurchase(sessionId: string): Promise<Purchase> {
  return describe(await findSession(sessionId));
}

/** Counts a download against the purchase. Returns whether it's allowed. */
export async function countDownload(sessionId: string): Promise<boolean> {
  const session = await findSession(sessionId);
  if (!session || describe(session) !== Purchase.Ready) return false;
  await stripe().checkout.sessions.update(sessionId, { metadata: { downloads: downloads(session) + 1 } });
  return true;
}
