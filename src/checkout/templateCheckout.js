// @ts-check
// What a template costs at checkout, decided on the server: `api/create-checkout-session.js` charges only
// what this returns, never a price, name or mode sent by the browser. Only templates are sold (Chris,
// 2026-12-10), and only once one is `ready` and carries a `price` in `src/data/templates.js`; service
// deposits are set per project and billed outside the site.
import { templates } from '../data/templates.js';

/** @typedef {{ id: string, name: string, status: string, price?: number }} CatalogTemplate */

/**
 * The line item for a template, or `null` when it cannot be bought.
 *
 * @param {unknown} templateId the id the browser sent
 * @param {ReadonlyArray<CatalogTemplate>} [catalog]
 * @returns {{ id: string, name: string, unitAmount: number } | null} `unitAmount` is in cents
 */
export function templateCheckoutItem(templateId, catalog = templates) {
  if (typeof templateId !== 'string') return null;
  const template = catalog.find((entry) => entry.id === templateId);
  if (!template || template.status !== 'ready') return null;
  const { price } = template;
  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) return null;
  return { id: template.id, name: template.name, unitAmount: Math.round(price * 100) };
}
