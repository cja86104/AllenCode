// @ts-check
import { lazy, Suspense } from 'react';
import LayerStack from './LayerStack.jsx';
import StepTabs from './StepTabs.jsx';
import { layerTimeline } from './layerTimeline.js';

// Service-specific tools load independently of the shared steps.
const OpeningInspector = lazy(() => import('./OpeningInspector.jsx'));
const HelmStudy = lazy(() => import('./HelmStudy.jsx'));
const FlowStudy = lazy(() => import('./FlowStudy.jsx'));
const WebStudy = lazy(() => import('./WebStudy.jsx'));
const SprintStudy = lazy(() => import('./SprintStudy.jsx'));

/** @typedef {import('./layerTimeline.js').StepId} StepId */

/** The narrowest the steps may be on a desktop, in px: "02 Transformation" needs it. */
const CONTROLS_MIN_PX = 480;
/** The narrowest they may be on a phone, centred under a narrower picture. */
const PHONE_CONTROLS_MIN_PX = 288;

/**
 * A chapter's stage contains the stack and its three step controls.
 * @param {{ excerpt: import('../../content/excerpts/index.js').Excerpt, screen: import('./LayerStack.jsx').Screen, progress: number,
 *   flat: boolean, view: StepId, width: number, phone: boolean, onPick: (step: StepId) => void }} props
 */
export default function LayerStage({ excerpt, screen, progress, flat, view, width, phone, onPick }) {
  const current = flat ? view : layerTimeline(progress).step;
  return (
    <div data-layer-stage style={{ width }} className="space-y-4">
      <div className="relative">
        <LayerStack excerpt={excerpt} screen={screen} progress={progress} flat={flat} view={view} width={width} />
        <Suspense fallback={null}>
          {excerpt.id === 'service-immersive' && <OpeningInspector />}
          {excerpt.id === 'service-custom' && <HelmStudy />}
          {excerpt.id === 'service-uiux' && <FlowStudy />}
          {excerpt.id === 'service-web' && <WebStudy />}
          {excerpt.id === 'service-mvp' && <SprintStudy screen={screen} />}
        </Suspense>
      </div>
      {/* Never narrower than the steps' words need (a portrait screen or a short phone makes a narrow stack). */}
      <div style={phone ? { marginInline: Math.min(0, (width - PHONE_CONTROLS_MIN_PX) / 2) } : { minWidth: CONTROLS_MIN_PX }}>
        <StepTabs current={current} onPick={onPick} phone={phone} />
      </div>
    </div>
  );
}
