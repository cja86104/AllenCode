// @ts-check
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Magnetic from './Magnetic';
import { useDoor } from '../door/DoorProvider.jsx';
import WorldViewToggle from './WorldViewToggle.jsx';
import PathBar, { PathChip } from '../pathbar/PathBar.jsx';
import { usePrefersReducedMotion } from '../field/environment.js';

const LINKS = Object.freeze([
  { to: '/products', label: 'Products' },
  { to: '/services', label: 'Services' },
  { to: '/templates', label: 'Templates' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]);

/** @type {ReadonlyArray<{ door: import('../door/doorStorage.js').Door, label: string }>} */
const DOOR_OPTIONS = Object.freeze([
  { door: 'a', label: 'Business' },
  { door: 'b', label: 'Templates/Custom' },
]);

/**
 * The primary action follows the door (spec section 4, "Always present"): templates for door B,
 * a project for door A and before a door is chosen.
 * @param {import('../door/doorStorage.js').Door | null} door
 * @returns {{ to: string, label: string }}
 */
export function primaryAction(door) {
  return door === 'b' ? { to: '/templates', label: 'Browse templates' } : { to: '/contact', label: 'Start a Project' };
}

/**
 * Lets the visitor change the door they chose at the fork.
 * @param {{ mobile?: boolean }} props
 */
function DoorSwitcher({ mobile = false }) {
  const { door, setDoor } = useDoor();
  return (
    <div role="group" aria-label="Show the site for" className={`flex rounded-full border border-white/15 p-0.5 ${mobile ? 'mt-3 w-fit' : ''}`}>
      {DOOR_OPTIONS.map((option) => (
        <button
          key={option.door}
          type="button"
          aria-pressed={door === option.door}
          onClick={() => setDoor(option.door)}
          style={mobile ? { minHeight: 44 } : undefined}
          className={`mono rounded-full px-3 py-1 text-[10px] uppercase tracking-widest transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
            door === option.door ? 'bg-white/15 text-white' : 'text-white/55 hover:text-white'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Site navigation. The full bar (links, road switch, 3D version, primary action) needs about 1,160px,
 * so it shows from the xl breakpoint (1280px); narrower screens use the menu, which holds all of it
 * (2026-11-25: the plain-view switch joined the bar and the bar no longer fit at 1024px). On regular routes it is sticky and takes its own space at the top of the page.
 * With `overlay` (field routes) it is fixed over the page instead, so pinned scenes start at the very
 * top and their full height is on screen when the page opens.
 *
 * @param {{ overlay?: boolean }} props
 */
export default function Nav({ overlay = false }) {
  const [open, setOpen] = useState(false);
  const { door } = useDoor();
  const action = primaryAction(door);
  const toggle = useRef(/** @type {HTMLButtonElement | null} */ (null));
  const menu = useRef(/** @type {HTMLElement | null} */ (null));
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    if (!open) return;
    /** @param {Event} event */
    function dismiss(event) {
      const target = event.target;
      if (target instanceof Node && !menu.current?.contains(target) && !toggle.current?.contains(target)) setOpen(false);
    }
    /** @param {KeyboardEvent} event */
    function escape(event) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus({ preventScroll: true });
    }
    const desktop = window.matchMedia('(min-width: 1280px)');
    const close = () => setOpen(false);
    window.addEventListener('popstate', close);
    desktop.addEventListener('change', close);
    document.addEventListener('pointerdown', dismiss, true);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('popstate', close);
      desktop.removeEventListener('change', close);
      document.removeEventListener('pointerdown', dismiss, true);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <header
      className={`${overlay ? 'fixed inset-x-0' : 'sticky'} top-0 z-50 border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-md`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-6 py-4 lg:px-10">
        <Link to="/" viewTransition onClick={() => setOpen(false)} className="mono shrink-0 whitespace-nowrap text-sm font-bold uppercase tracking-[0.2em] text-white">
          Allen<span className="text-orange-500">Code</span> Co.
        </Link>

        <nav className="hidden items-center gap-6 xl:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              viewTransition
              className={({ isActive }) =>
                `mono text-xs uppercase tracking-widest transition-colors ${isActive ? 'text-orange-500' : 'text-white/70 hover:text-white'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <DoorSwitcher />
          <WorldViewToggle className="whitespace-nowrap" />
          <Magnetic>
            <Link
              to={action.to}
              viewTransition
              data-primary-action
              className="rounded-full border border-orange-500 px-5 py-2 mono text-xs uppercase tracking-widest text-orange-500 transition-colors hover:bg-orange-500 hover:text-black"
            >
              {action.label}
            </Link>
          </Magnetic>
        </nav>

        <div className="flex min-w-0 items-center gap-3 xl:hidden">
          {/* The path on a phone (Living Source Phase 3): one chip, below 768 px; from there the bar's row. */}
          <PathChip />
          {/* Below the full bar, the primary action beside the menu button from 640px (2026-11-26: it was
              one tap down on every screen under 1280px); on phones it stays in the menu. Only one copy
              of it is shown at any width: this one is hidden from 1280px, where the full bar has it. */}
          <Link
            to={action.to}
            viewTransition
            data-primary-action-compact
            className="hidden whitespace-nowrap rounded-full border border-orange-500 px-4 py-2 mono text-xs uppercase tracking-widest text-orange-500 transition-colors hover:bg-orange-500 hover:text-black sm:inline-block"
          >
            {action.label}
          </Link>
          <button ref={toggle} type="button" aria-label="Toggle menu" aria-expanded={open}
            aria-controls={open ? 'mobile-menu' : undefined} onClick={() => setOpen((o) => !o)}
            style={{ padding: 10, margin: -10, borderRadius: '50%' }}
            className={open ? 'text-ember' : 'text-white'}>
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* The path bar (Living Source Phase 3): the world-off site's second row, from 768 px. */}
      <PathBar />

      <AnimatePresence>
        {open && (
          <motion.nav
            ref={menu} id="mobile-menu" data-lenis-prevent
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : .16 }}
            className="border-t border-white/10 xl:hidden"
            style={{
              position: 'absolute', inset: '100% 0 auto', background: '#101113',
              maxHeight: 'calc(100dvh - 100%)', overflowY: 'auto', overscrollBehavior: 'contain',
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
            aria-label="Mobile"
          >
            <div className="flex flex-col gap-1 px-6 py-4">
              {LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  viewTransition
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `mono border-b border-white/5 py-3 text-sm uppercase tracking-widest ${isActive ? 'text-orange-500' : 'text-white/80'}`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <DoorSwitcher mobile />
              <WorldViewToggle className="mt-4" />
              <Link
                to={action.to}
                viewTransition
                onClick={() => setOpen(false)}
                className="mono mt-3 rounded-full border border-orange-500 px-5 py-3 text-center text-xs uppercase tracking-widest text-orange-500"
              >
                {action.label}
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
