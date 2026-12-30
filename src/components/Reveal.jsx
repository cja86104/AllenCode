// @ts-check
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../field/environment.js';
import { useHydrated } from '../ssr/useHydrated.js';

/**
 * Fades and lifts its content in the first time it scrolls into view. Content on a page's first
 * screen passes `instant`: it is shown at once, because a browser does not count an element as
 * painted while it is invisible, and fading the first screen in delayed it by seconds on a phone.
 * @param {{ children: import('react').ReactNode, delay?: number, className?: string, y?: number, instant?: boolean }} props
 */
export default function Reveal({ children, delay = 0, className = '', y = 40, instant = false }) {
  const reduced = usePrefersReducedMotion();
  const phone = useHydrated() && window.innerWidth < 768 && !document.documentElement.hasAttribute('data-likely-world');
  if (instant || reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      // Hidden until it scrolls into view, which needs JavaScript; index.html's <noscript> style shows
      // every [data-reveal] when JavaScript is off, so a prebuilt page reads in full (Phase 9).
      data-reveal
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={phone ? { once: true, amount: 'some', margin: '0px 0px 88px 0px' } : { once: true, amount: 0.2 }}
      transition={{ duration: phone ? 0.46 : 0.7, delay: phone ? 0 : delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
