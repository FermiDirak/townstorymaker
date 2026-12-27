import type { NextRequest } from 'next/server';
import Stripe from 'stripe';
import { Purchase, checkPurchase } from '../../shop/purchases';
import sendDownloadEmail from '../../shop/sendDownloadEmail';

/** Stripe calls this after each payment. If it fails, Stripe tries again later. */
export async function POST(request: NextRequest) {
  let event: Stripe.Event;
  try {
    event = Stripe.webhooks.constructEvent(
      await request.text(),
      request.headers.get('stripe-signature') ?? '',
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch {
    return new Response('That didn’t come from Stripe.', { status: 400 });
  }
  // The second one is for banks that take a few days to pay.
  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const { id, customer_details: buyer } = event.data.object;
    if (buyer?.email && (await checkPurchase(id)) === Purchase.Ready) await sendDownloadEmail(buyer.email, id);
  }
  return new Response(null, { status: 204 });
}
