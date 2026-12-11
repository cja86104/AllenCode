// @ts-check
// Vercel Serverless Function
// POST /api/create-checkout-session
//
// Creates a real Stripe Checkout Session for one template. The price and name come from the
// server (src/checkout/templateCheckout.js, which reads src/data/templates.js), never from the
// browser: only a template that is `ready` and has a `price` can be bought. Service deposits are
// not sold here (Chris, 2026-12-10); they are set per project and billed outside the site.
//
// Required environment variables (set in Vercel project settings, never in code):
//   STRIPE_SECRET_KEY   sk_test_... or sk_live_...
//
// Request body:
//   {
//     templateId: string,          e.g. "ignite" (an `id` in src/data/templates.js)
//     customerName: string,
//     customerEmail: string
//   }
// Any other field, such as a price or title, is ignored.
//
// Response: { url: string }  -- the Stripe-hosted Checkout URL to redirect the browser to.

import Stripe from 'stripe';
import { templateCheckoutItem } from '../src/checkout/templateCheckout.js';

/**
 * The parts of Vercel's Node request and response this route uses.
 * @typedef {{ method?: string, headers: Record<string, string | string[] | undefined>, body?: unknown }} CheckoutRequest
 * @typedef {{
 *   status(code: number): CheckoutResponse,
 *   json(payload: unknown): unknown,
 *   setHeader(name: string, value: string): unknown,
 * }} CheckoutResponse
 */

/**
 * @param {unknown} email
 * @returns {email is string}
 */
function isValidEmail(email) {
  return typeof email === 'string' && /^\S+@\S+\.\S+$/.test(email);
}

/**
 * @param {CheckoutRequest} req
 * @param {CheckoutResponse} res
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    console.error('Missing STRIPE_SECRET_KEY environment variable');
    return res.status(500).json({ error: 'Payments are not configured yet.' });
  }

  /** @type {Record<string, unknown>} */
  const body = req.body && typeof req.body === 'object' ? /** @type {Record<string, unknown>} */ (req.body) : {};
  const { templateId, customerName, customerEmail } = body;

  const item = templateCheckoutItem(templateId);
  if (!item) {
    return res.status(400).json({ error: 'That template is not available to buy.' });
  }
  if (typeof customerName !== 'string' || !customerName.trim()) {
    return res.status(400).json({ error: 'Enter your name.' });
  }
  if (!isValidEmail(customerEmail)) {
    return res.status(400).json({ error: 'Enter a valid email.' });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  const originHeader = req.headers.origin;
  const origin = typeof originHeader === 'string' && originHeader ? originHeader : `https://${req.headers.host}`;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: customerEmail,
      managed_payments: { enabled: false },
      line_items: [
        {
          price_data: {
            currency: 'usd',
            unit_amount: item.unitAmount,
            product_data: {
              name: item.name,
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        templateId: item.id,
        customerName,
      },
      success_url: `${origin}/checkout-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/templates`,
    });

    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('Stripe Checkout session creation failed:', err);
    return res.status(502).json({ error: 'Could not start checkout. Please try again.' });
  }
}