// @ts-check
import { products } from '../data/products.js';
import { services } from '../data/services.js';
import { serviceScreens } from '../data/serviceScreens.js';
import { excerpts as approvedRegistry, getExcerpt } from '../content/excerpts/index.js';
import { PRODUCT_EXCERPTS } from '../scenes/ProductChapter.jsx';
import { SERVICE_CHAPTERS } from '../scenes/ServiceChapters.jsx';
import { templates } from '../data/templates.js';
import { DOOR_B_TEMPLATES } from '../scenes/TemplateChapter.jsx';

/** @typedef {import('../content/excerpts/index.js').Excerpt} Excerpt */

/**
 * One stop on a road beyond the fork. `kind` decides its landmark: a product's screen resolving into
 * its loop, a product still being written (`unfinished`), a service's screen, the audit's checked
 * file, the commits of how I work, a template's screen resolving into its loop (the family road,
 * W3), a stop of words with no landmark (done for you), or, where the roads meet (W4), the workshop's
 * portrait and the frame your idea's sketch is built on.
 * `signBefore` (2026-11-16) puts a sign across the road just before the stop ("our work/" before the
 * products).
 * @typedef {{ id: string, name: string, kind: 'product' | 'unfinished' | 'service' | 'audit' | 'commits' | 'template' | 'words' | 'portrait' | 'sketch', excerptId: string | null, signBefore?: string }} RoadStop
 */

/** The audit chapter has no screen: its real thing is its own file, every line checked. */
const AUDIT_SLUG = 'technical-audits';

/** The sign across the business road between the services and the products (Chris, 2026-11-16). */
export const OUR_WORK = 'our work/';

/**
 * The business road's stops (Code World spec, section 3; W2.1), from the site's own data: the
 * services first, in the chapters' order, then under the "our work/" sign the products, in
 * `products.js` order, then how I work (Chris, 2026-11-16: "services first"; it was products first
 * from 2026-11-10). A product or service without an approved excerpt, or without the screen or loop
 * it would resolve into, is left out rather than drawn half-built.
 * @param {{ includeDrafts?: boolean, registry?: Readonly<Record<string, Excerpt>> }} [options]
 * @returns {RoadStop[]}
 */

export function businessRoadStops({ includeDrafts = false, registry = approvedRegistry } = {}) {
  const has = (/** @type {string | undefined} */ id) => Boolean(id && getExcerpt(id, { includeDrafts, registry }));
  /** @type {RoadStop[]} */
  const stops = [];

  // The services first, then the products under the "our work/" sign (Chris, 2026-11-16).
  for (const { slug, excerptId } of SERVICE_CHAPTERS) {
    const service = services.find((s) => s.slug === slug);
    if (!service || !has(excerptId)) continue;
    if (slug === AUDIT_SLUG) {
      stops.push({ id: slug, name: service.name, kind: 'audit', excerptId });
    } else if (Object.hasOwn(serviceScreens, slug) && serviceScreens[/** @type {keyof typeof serviceScreens} */ (slug)]) {
      stops.push({ id: slug, name: service.name, kind: 'service', excerptId });
    }
  }

  const firstProduct = stops.length;
  for (const product of products) {
    const excerptId = PRODUCT_EXCERPTS[product.slug];
    if (!has(excerptId)) continue;
    if (product.status === 'live') {
      if (product.previewVideo && product.poster) stops.push({ id: product.slug, name: product.name, kind: 'product', excerptId });
    } else {
      stops.push({ id: product.slug, name: product.name, kind: 'unfinished', excerptId });
    }
  }
  if (stops.length > firstProduct) stops[firstProduct] = { ...stops[firstProduct], signBefore: OUR_WORK };

  stops.push({ id: 'how-i-work', name: 'How we work', kind: 'commits', excerptId: null });
  return stops;
}

/**
 * The family road's stops (Code World spec, section 3; W3.2): Hearth (door B's opening), then door
 * B's templates in their chapter order, then done for you as a stop of words. A template without an
 * approved excerpt or without its loop and poster is left out, as a product is.
 * @param {{ includeDrafts?: boolean, registry?: Readonly<Record<string, Excerpt>> }} [options]
 * @returns {RoadStop[]}
 */
export function familyRoadStops({ includeDrafts = false, registry = approvedRegistry } = {}) {
  const has = (/** @type {string | undefined} */ id) => Boolean(id && getExcerpt(id, { includeDrafts, registry }));
  const hearth = templates.find((t) => t.id === 'hearth');
  /** @type {RoadStop[]} */
  const stops = [];
  for (const template of [...(hearth ? [hearth] : []), ...DOOR_B_TEMPLATES]) {
    if (!has(template.excerpt) || !template.previewVideo || !template.poster) continue;
    stops.push({ id: template.id, name: template.name, kind: 'template', excerptId: template.excerpt });
  }
  stops.push({ id: 'done-for-you', name: 'Done for you', kind: 'words', excerptId: null });
  return stops;
}

/**
 * Where both roads meet (Code World W4): the workshop (Chris's story, the builder excerpt, becoming
 * his photo) and the frame the visitor's idea is sketched on. Both doors' roads end with these.
 * @type {ReadonlyArray<RoadStop>}
 */
export const MEETING_STOPS = Object.freeze([
  Object.freeze({ id: 'workshop', name: 'The workshop', kind: /** @type {const} */ ('portrait'), excerptId: 'builder' }),
  Object.freeze({ id: 'your-idea', name: 'Your idea', kind: /** @type {const} */ ('sketch'), excerptId: null }),
]);

/**
 * The road stop a chapter's flight lands at, from the flight's key prefix: door A's chapters name
 * their flights by their stop (`underfire-ai`), door B's by their own slugs (`door-b-intro` for
 * Hearth, `template-<id>` for a template; W3.5), the builder and the idea by theirs (`builder`, `idea`;
 * W4). Anything else is returned as it is.
 * @param {string} slug
 */
export function stopForFlight(slug) {
  if (slug === 'door-b-intro') return 'hearth';
  if (slug === 'builder') return 'workshop';
  if (slug === 'idea') return 'your-idea';
  if (slug.startsWith('template-')) return slug.slice('template-'.length);
  return slug;
}
