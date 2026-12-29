// @ts-check
import { useLocation } from 'react-router-dom';
import { glideTo } from '../scroll/glide.js';
import { useIsomorphicLayoutEffect } from '../ssr/useHydrated.js';

/**
 * Starts every new page at the top, before the browser paints it, so a phone never shows the new
 * page at the old page's scroll position. It jumps through the scroll engine when one is running,
 * so smooth scrolling does not carry the old position onto the new page, and with
 * `behavior: 'instant'` so the stylesheet's smooth scrolling does not turn the jump into a scroll
 * a phone cuts short.
 */
export default function ScrollToTop() {
  const { pathname, search, hash, key } = useLocation();
  // The logo navigates to / even when we're already there. Preserve in-page
  // navigation for filters and anchors, which manage their own scroll.
  const homeVisit = pathname === '/' && !search && !hash ? key : null;
  useIsomorphicLayoutEffect(() => {
    glideTo(0, { instant: true });
  }, [pathname, homeVisit]);
  return null;
}
