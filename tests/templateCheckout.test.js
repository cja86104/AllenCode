// @ts-check
import { describe, expect, it } from 'vitest';
import { templateCheckoutItem } from '../src/checkout/templateCheckout.js';
import { templates } from '../src/data/templates.js';

const catalog = [
  { id: 'ready-priced', name: 'Ready — Priced', status: 'ready', price: 89 },
  { id: 'ready-cents', name: 'Ready — Cents', status: 'ready', price: 95.5 },
  { id: 'concept-priced', name: 'Concept — Priced', status: 'concept', price: 129 },
  { id: 'ready-unpriced', name: 'Ready — Unpriced', status: 'ready' },
  { id: 'ready-free', name: 'Ready — Free', status: 'ready', price: 0 },
];

describe('templateCheckoutItem', () => {
  it('prices a ready template from the catalog, in cents', () => {
    expect(templateCheckoutItem('ready-priced', catalog)).toEqual({
      id: 'ready-priced',
      name: 'Ready — Priced',
      unitAmount: 8900,
    });
  });

  it('rounds a price with cents to a whole number of cents', () => {
    expect(templateCheckoutItem('ready-cents', catalog)?.unitAmount).toBe(9550);
  });

  it('refuses a concept template, even with a price', () => {
    expect(templateCheckoutItem('concept-priced', catalog)).toBeNull();
  });

  it('refuses a ready template with no price or a price of zero', () => {
    expect(templateCheckoutItem('ready-unpriced', catalog)).toBeNull();
    expect(templateCheckoutItem('ready-free', catalog)).toBeNull();
  });

  it('refuses an id the catalog does not hold, or one that is not a string', () => {
    expect(templateCheckoutItem('nope', catalog)).toBeNull();
    expect(templateCheckoutItem(undefined, catalog)).toBeNull();
    expect(templateCheckoutItem(42, catalog)).toBeNull();
    expect(templateCheckoutItem({ id: 'ready-priced' }, catalog)).toBeNull();
  });

  it('sells nothing from the real catalog that is not ready and priced', () => {
    for (const template of templates) {
      const item = templateCheckoutItem(template.id);
      const sellable = template.status === 'ready' && 'price' in template && typeof template.price === 'number';
      expect(item === null, template.id).toBe(!sellable);
    }
  });
});
