// @ts-check
import './Fork.css';
import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useDoor } from './DoorProvider.jsx';
import { fieldBus } from '../field/fieldBus.js';
import { usePrefersReducedMotion } from '../field/environment.js';
import { glideTo } from '../scroll/glide.js';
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

/** How long the chosen file takes to open before the page glides on, in milliseconds. */
export const OPEN_MS = 650;
/** How long after the glide starts the fork returns to its two files (by then it is off screen). */
const SETTLE_MS = 1900;
/** How bright the code field flares when a file opens, and how long it takes to settle back. */
const SURGE = 2.6;
const SURGE_MS = 1700;

/** Both paths preserve their chapter target and the shared field transition. */
export default function Fork() {
  const { door, setDoor } = useDoor();
  const reducedMotion = usePrefersReducedMotion();
  const [opening, setOpening] = useState(/** @type {Door | null} */ (null));

  useEffect(() => {
    if (!opening) return undefined;
    const option = DOORS.find((candidate) => candidate.door === opening);
    let frame = 0;
    let start = 0;
    /** @param {number} time */
    const surge = (time) => {
      if (!start) start = time;
      const k = Math.min(1, (time - start) / SURGE_MS);
      fieldBus.set({ intensity: 1 + (SURGE - 1) * (1 - k) * (1 - k) });
      if (k < 1) frame = requestAnimationFrame(surge);
    };
    if (!reducedMotion) frame = requestAnimationFrame(surge);
    const glide = window.setTimeout(
      () => {
        const chapter = option ? document.querySelector(option.firstChapter) : null;
        if (chapter) glideTo(chapter.getBoundingClientRect().top + window.scrollY, { instant: reducedMotion });
      },
      reducedMotion ? 0 : OPEN_MS,
    );
    const settle = window.setTimeout(() => setOpening(null), reducedMotion ? 0 : OPEN_MS + SETTLE_MS);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(glide);
      window.clearTimeout(settle);
      fieldBus.set({ intensity: 1 });
    };
  }, [opening, reducedMotion]);

  const shown = opening ? DOORS.filter((option) => option.door === opening) : DOORS;

  return (
    <MotionConfig reducedMotion="user">
      <div role="group" aria-label="What brings you here?" className="fork-pair">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((option) => {
            const chosen = door === option.door;
            const isOpening = opening === option.door;
            const promiseId = `fork-${option.door}-promise`;
            return (
              <motion.button
                key={option.door}
                type="button"
                aria-pressed={chosen}
                aria-describedby={promiseId}
                data-door-card={option.door}
                data-opening={isOpening ? 'true' : undefined}
                onClick={() => {
                  setDoor(option.door);
                  setOpening(option.door);
                }}
                exit={{ opacity: 0, transition: { duration: reducedMotion ? 0 : .28 } }}
              >
                <span className="fork-index mono" aria-hidden="true">
                  {isOpening ? `opening ${option.file}` : option.file}
                  <span>{chosen ? 'Selected' : option.door === 'a' ? '01' : '02'}</span>
                </span>
                <span className="fork-art" aria-hidden="true"><i /><i /><i /></span>
                <span className="fork-copy">
                  <span className="fork-label">{option.label}</span>
                  <span id={promiseId} aria-hidden="true" className="mono">{option.promise}</span>
                </span>
                <span aria-hidden="true" className="fork-arrow">&#8599;</span>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
