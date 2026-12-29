// @ts-check
import { lazy, Suspense, useEffect, useState } from 'react';
import { Outlet, RouterProvider, createBrowserRouter, useLocation, useSearchParams } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Nav from './components/Nav';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Noise from './components/Noise';
import CustomCursor from './components/CustomCursor';
import FieldLayer from './field/FieldLayer.jsx';
import DoorProvider from './door/DoorProvider.jsx';
import CheckoutSuccess from './pages/CheckoutSuccess';
import NotFound from './pages/NotFound';
import RouteError from './pages/RouteError.jsx';
import { useWorldPage } from './world/worldSwitch.js';
import { useHydrated } from './ssr/useHydrated.js';

// These pages are split from the shared shell. Load the initial prebuilt page before hydration;
// lazy components still load on demand when reached by navigation.
const loadContact = () => import('./pages/Contact.jsx');
const Contact = lazy(loadContact);
const loadHome = () => import('./pages/Home.jsx');
const loadProducts = () => import('./pages/ProductPages.jsx');
const ProductPages = lazy(loadProducts);
const loadServices = () => import('./pages/Services.jsx');
const Services = lazy(loadServices);
const loadAbout = () => import('./pages/About.jsx');
const About = lazy(loadAbout);
const loadTemplates = () => import('./pages/Templates.jsx');
const Home = lazy(loadHome);
const Templates = lazy(loadTemplates);

// The Code world prototype (docs/superpowers/plans/2026-11-10-code-world-prototype.md): unlinked,
// noindex, outside the site's shell, and in its own chunk, so the site never downloads it.
// The Code World on the home page behind `/?world=1` (Code World W1.3), loaded only when switched on.
const DesignStudio = lazy(() => import('./world/DesignStudio.jsx'));
const Showroom = lazy(() => import('./world/Showroom.jsx'));
const Workbench = lazy(() => import('./world/Workbench.jsx'));
const EngineeringRoom = lazy(() => import('./world/EngineeringRoom.jsx'));
const WorldLayer = lazy(() => import('./world/WorldLayer.jsx'));
// The frame readout for the world-off site (`?meter=1`), in its own chunk so the entry stays inside its budget.
const PlainFrameMeter = lazy(() => import('./components/PlainFrameMeter.jsx'));

/**
 * The frame every page shares: the skip link, the code field behind everything (Chris, 2026-11-09:
 * on every page, not only the home page), the nav over the page, and the footer.
 */
function AppShell() {
  const { pathname } = useLocation();
  const world = useWorldPage();
  const hydrated = useHydrated();
  const [searchParams] = useSearchParams();
  const showPlainMeter = !world && hydrated && searchParams.get('meter') === '1';
  // The stretch held before the first paint (index.html) follows whether one is drawn, once the page
  // knows (W6): until hydration the held space stands in for the spacer.
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.toggleAttribute('data-stretch-ahead', world === 'stretch');
    // The path bar shows only with the world off (Living Source Phase 3); the mark follows the world too.
    document.documentElement.toggleAttribute('data-likely-world', world !== null);
  }, [hydrated, world]);
  return (
    <DoorProvider>
      {/* The first thing a keyboard reaches: straight past the nav and the pinned scenes' chrome. */}
      <a
        href="#main"
        data-skip-link
        className="sr-only z-[60] rounded-full bg-ember px-5 py-2 mono text-xs uppercase tracking-widest text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <ScrollToTop />
      <Noise />
      <CustomCursor />
      {world ? (
        <Suspense fallback={null}>
          {world === 'signal' ? null : world === 'workbench' ? <Workbench /> : world === 'studio' ? <DesignStudio /> : world === 'showroom' ? <Showroom /> : world === 'engineering' ? <EngineeringRoom /> : <WorldLayer />}
        </Suspense>
      ) : (
        <FieldLayer pathname={pathname} />
      )}
      {showPlainMeter && (
        <Suspense fallback={null}>
          <PlainFrameMeter />
        </Suspense>
      )}
      {/* The shell is clear so the fixed field behind it shows through, and uses overflow-x: clip,
          because overflow-x: hidden makes the shell a scroll container and breaks position: sticky
          in the pinned chapters. */}
      <div className="relative flex min-h-screen flex-col overflow-x-clip">
        <Nav overlay />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {/* An inner page’s stretch of road (Code World W5a; a screen since 2026-11-17) of the world before
              the page, in world mode only, after hydration; the world draws it. */}
          {world === 'stretch' && <div data-world-stretch aria-hidden="true" className="h-[100vh]" />}
          <Outlet />
        </main>
        <Footer />
      </div>
      <Analytics />
    </DoorProvider>
  );
}

/**
 * Every route the site serves. The server and the browser's initial prebuilt route pass the actual
 * page component; subsequent navigation can use the lazy component. The Suspense boundaries
 * remain identical in the server and client trees.
 * @param {import('react').ComponentType} HomePage
 * @param {import('react').ComponentType} TemplatesPage
 * @param {import('react').ComponentType} [ContactPage]
 * @param {import('react').ComponentType} [ProductPage]
 * @param {import('react').ComponentType} [ServicesPage]
 * @param {import('react').ComponentType} [AboutPage]
 * @returns {import('react-router-dom').RouteObject[]}
 */
export function createRoutes(HomePage, TemplatesPage, ContactPage = Contact, ProductPage = ProductPages, ServicesPage = Services, AboutPage = About) {
  const products = <Suspense fallback={<div aria-hidden="true" className="min-h-screen" />}><ProductPage /></Suspense>;
  return [
    {
      element: <AppShell />,
      errorElement: <RouteError />,
      children: [
        {
          path: '/',
          element: (
            // A screen's height while the home page's code arrives, so the footer never paints at the
            // top and then jumps down (measured: CLS 0.59 on desktop before this).
            <Suspense fallback={<div aria-hidden="true" className="min-h-screen" />}>
              <HomePage />
            </Suspense>
          ),
        },
        { path: '/products', element: products },
        { path: '/products/:slug', element: products },
        { path: '/services', element: (
          <Suspense fallback={<div aria-hidden="true" className="min-h-screen" />}><ServicesPage /></Suspense>
        ) },
        {
          path: '/templates',
          element: (
            <Suspense fallback={<div aria-hidden="true" className="min-h-screen" />}>
              <TemplatesPage />
            </Suspense>
          ),
        },
        { path: '/about', element: (
          <Suspense fallback={<div aria-hidden="true" className="min-h-screen" />}><AboutPage /></Suspense>
        ) },
        { path: '/contact', element: (
          <Suspense fallback={<div aria-hidden="true" className="min-h-screen" />}>
            <ContactPage />
          </Suspense>
        ) },
        { path: '/checkout-success', element: <CheckoutSuccess /> },
        { path: '*', element: <NotFound /> },
      ],
    },
  ];
}

/** The routes for an empty client-rendered shell and subsequent navigation. */
export const routes = createRoutes(Home, Templates);

/**
 * Resolve a prebuilt page before hydrating it. A failed import is passed to the router's existing
 * error boundary rather than fetching the same chunk again.
 * @param {() => Promise<{default: import('react').ComponentType}>} load
 * @returns {Promise<import('react').ComponentType>}
 */
async function resolvePage(load) {
  try {
    return (await load()).default;
  } catch (error) {
    return function RouteLoadFailure() { throw error; };
  }
}

/**
 * Hydrate with the initial route's module already resolved. In particular the remembered door
 * cannot race a still-suspended home page during its first hydration.
 * @param {string} pathname
 */
export async function loadInitialRoutes(pathname) {
  const path = pathname.replace(/\/+$/, '').toLowerCase();
  if (path === '') return createRoutes(await resolvePage(loadHome), Templates);
  if (path === '/about') return createRoutes(Home, Templates, Contact, ProductPages, Services, await resolvePage(loadAbout));
  if (path === '/services') return createRoutes(Home, Templates, Contact, ProductPages, await resolvePage(loadServices));
  if (/^\/products(?:\/[^/]+)?$/.test(path)) return createRoutes(Home, Templates, Contact, await resolvePage(loadProducts));
  if (path === '/contact') return createRoutes(Home, Templates, await resolvePage(loadContact));
  if (path === '/templates') return createRoutes(Home, await resolvePage(loadTemplates));
  return routes;
}

/** @param {{initialRoutes?: import('react-router-dom').RouteObject[]}} props */
export default function App({ initialRoutes = routes }) {
  // Created on first render, so the router starts from the address the page opened at.
  const [router] = useState(() => createBrowserRouter(initialRoutes));
  return <RouterProvider router={router} />;
}
