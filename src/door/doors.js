// @ts-check
import { SERVICE_CHAPTERS } from '../data/homeOrder.js';

/** @typedef {import('./doorStorage.js').Door} Door */

/**
 * The two doors as files to open: a folder name, the choice in the visitor's words, a one-line
 * promise, and the first chapter the page glides to once the file is open.
 * @type {ReadonlyArray<{ door: Door, file: string, label: string, promise: string, firstChapter: string }>}
 */
export const DOORS = Object.freeze([
  {
    door: 'a',
    file: 'business/',
    label: "I'm building a product or business",
    promise: 'products, MVPs and AI tools',
    // Every service chapter, in story order: the page holds only those shown, and the first of them in
    // the page is where business/ opens (2026-11-27: this named MVP Sprints, so it glided past the two
    // flagships once they led).
    firstChapter: SERVICE_CHAPTERS.map(({ slug }) => `[data-chapter="${slug}"]`).join(', '),
  },
  {
    door: 'b',
    file: 'family/',
    label: 'I want a site for me or my family',
    promise: 'your names, your photos, your dates',
    firstChapter: '[data-door-b-intro]',
  },
]);
