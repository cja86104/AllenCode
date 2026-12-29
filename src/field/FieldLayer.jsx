// @ts-check
import { Component, lazy, Suspense, useEffect, useState } from 'react';
import CssField from './CssField.jsx';
const FieldScene = lazy(() => import('./FieldScene.jsx'));
const PagePlate = lazy(() => import('./PagePlate.jsx'));

/**
 * If the renderer's code cannot load (a dropped connection, or a page left open across a deploy
 * whose files have since changed), the page keeps its content and the static texture, which is
 * already on the page, instead of failing.
 * @extends {Component<{ children: import('react').ReactNode }, { failed: boolean }>}
 */
class FieldBoundary extends Component {
  /** @param {{ children: import('react').ReactNode }} props */
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Longest the renderer waits for the browser to go idle once the page has loaded. */
const IDLE_TIMEOUT_MS = 1500;

/**
 * True once the page has loaded and the browser is idle, so the renderer's start (its code, the
 * glyph atlas, the shaders) never competes with the page's first paint (spec section 9). Measured
 * before this: on a throttled phone the renderer's start-up ran during the first paint.
 * @returns {boolean}
 */
export function useAfterFirstPaint() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let idle = 0;
    let timer = 0;
    const start = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idle = window.requestIdleCallback(() => setReady(true), { timeout: IDLE_TIMEOUT_MS });
      } else {
        timer = window.setTimeout(() => setReady(true), 200);
      }
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (idle && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, []);
  return ready;
}

/** The Studio surface persists beneath optional chapter transformations.
 * @param {{pathname?: string}} props
 */
export default function FieldLayer({pathname = '/'}) {
  const ready = useAfterFirstPaint();
  const path = pathname.replace(/\/+$/, '').toLowerCase();

  return (
    <>
      <CssField>
        {path && ready && (
          <FieldBoundary key={path}>
            <Suspense fallback={null}>
              <PagePlate path={path} />
            </Suspense>
          </FieldBoundary>
        )}
      </CssField>
      {ready && (
        <FieldBoundary>
          <Suspense fallback={null}>
            <FieldScene />
          </Suspense>
        </FieldBoundary>
      )}
    </>
  );
}
