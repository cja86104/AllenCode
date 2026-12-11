// @ts-check
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The Stripe SDK talks to Stripe's servers, so it is replaced; the session it would create is
// recorded instead. The catalog is a fixture: the real one has no template that is both ready and priced.
const { createSession } = vi.hoisted(() => ({
  createSession: vi.fn(async () => ({ url: 'https://checkout.stripe.com/c/pay/cs_test_123' })),
}));

vi.mock('stripe', () => ({
  default: vi.fn(() => ({ checkout: { sessions: { create: createSession } } })),
}));

vi.mock('../src/data/templates.js', () => ({
  templates: [
    { id: 'ready-priced', name: 'Ready — Priced', status: 'ready', price: 89 },
    { id: 'concept-priced', name: 'Concept — Priced', status: 'concept', price: 129 },
  ],
}));

const { default: handler } = await import('../api/create-checkout-session.js');

/** A response that records what the handler sent. */
function fakeResponse() {
  const res = {
    statusCode: 0,
    /** @type {unknown} */
    body: undefined,
    /** @type {Record<string, string>} */
    headers: {},
    /** @param {number} code */
    status(code) {
      res.statusCode = code;
      return res;
    },
    /** @param {unknown} payload */
    json(payload) {
      res.body = payload;
      return res;
    },
    /** @param {string} name @param {string} value */
    setHeader(name, value) {
      res.headers[name] = value;
      return res;
    },
  };
  return res;
}

/** @param {Record<string, unknown>} body */
function post(body) {
  return { method: 'POST', headers: { origin: 'https://allencodeco.com' }, body };
}

const customer = { customerName: 'Ada Lovelace', customerEmail: 'ada@example.com' };

describe('POST /api/create-checkout-session', () => {
  beforeEach(() => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_fixture');
    createSession.mockClear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('charges the catalog price and name, whatever price and title the browser sends', async () => {
    const res = fakeResponse();
    await handler(post({ templateId: 'ready-priced', priceInCents: 100, title: 'Anything', ...customer }), res);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ url: 'https://checkout.stripe.com/c/pay/cs_test_123' });
    expect(createSession).toHaveBeenCalledTimes(1);
    const [session] = /** @type {any[][]} */ (createSession.mock.calls)[0];
    expect(session.line_items).toEqual([
      { price_data: { currency: 'usd', unit_amount: 8900, product_data: { name: 'Ready — Priced' } }, quantity: 1 },
    ]);
    expect(session.metadata).toEqual({ templateId: 'ready-priced', customerName: 'Ada Lovelace' });
    expect(session.customer_email).toBe('ada@example.com');
    expect(session.cancel_url).toBe('https://allencodeco.com/templates');
  });

  it('refuses a concept template and never reaches Stripe', async () => {
    const res = fakeResponse();
    await handler(post({ templateId: 'concept-priced', ...customer }), res);

    expect(res.statusCode).toBe(400);
    expect(createSession).not.toHaveBeenCalled();
  });

  it('refuses the old shape: a browser-set price, title and deposit with no template', async () => {
    const res = fakeResponse();
    await handler(
      post({ title: 'MVP Sprints', priceInCents: 100, mode: 'deposit', description: 'x', ...customer }),
      res,
    );

    expect(res.statusCode).toBe(400);
    expect(createSession).not.toHaveBeenCalled();
  });

  it('refuses an unknown template', async () => {
    const res = fakeResponse();
    await handler(post({ templateId: 'not-a-template', ...customer }), res);

    expect(res.statusCode).toBe(400);
    expect(createSession).not.toHaveBeenCalled();
  });
});
