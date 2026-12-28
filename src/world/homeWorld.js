// @ts-check
import { facade, placeInk } from './places.js';
import { readingCityChapter } from './city.js';
import { crossing } from './aircraft.js';
import { bridgeLight, restingBridge, spanRange } from './terrain.js';
import gate from '../content/excerpts/gate.js';
import ambient from '../content/excerpts/ambient.js';
import underfire from '../content/excerpts/product-underfire-ai.js';
import { fieldBus } from '../field/fieldBus.js';
import { loadTarget } from '../field/loadTarget.js';
import { resolveTransform } from '../field/resolveTransform.js';
import { buildRoadWorld, buildWorld } from './shapes.js';
import { stopForFlight } from './roads.js';
import { landmarkRect } from './landmark.js';
import { flightBudgetFor, toWorldFlight } from './worldFlight.js';
import { driveCamera } from './drive.js';
import { clearJumpHandler, jumpStep, setJumpHandler } from './jump.js';
import { glideTo } from '../scroll/glide.js';
import { NO_WORDS, wordsRectNdc } from './wordsRect.js';

/** @typedef {[number, number, number]} Vec3 */
/** @typedef {import('./route.js').Route} Route */
/** @typedef {import('./worldTrack.js').TrackSection} TrackSection */
/** @typedef {{ track: ReturnType<typeof import('./worldTrack.js').buildTrack>, sections: TrackSection[], version: number }} TrackState */
/** @typedef {{ eye: Vec3, target: Vec3, fov: number }} Camera */

/** As the field fades a flight while the chapter's real screen takes over (`FieldStage`). */
const FLIGHT_FADE_FROM = 0.92;
/** Ground ripples activate over this much scroll after the gate, in screens. */
const RIPPLE_FADE = 0.5;

/** @param {number} a @param {number} b @param {number} x */
const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** @param {number} x */
const clamp01 = (x) => Math.min(1, Math.max(0, x));

/**
 * Buildings keep their own code after a visit. Only the interactive sketch uses a flight.
 * With `surroundings` (2026-11-16, passed in from the world layer) the road is built whole once, at its
 * door's world budget, and drawn cut to what stands around the camera, cut again as the camera travels
 * (`surroundings.js`), so a road of any length fits the tier's budget.
 * @param {{
 *   renderer: ReturnType<typeof import('./worldRenderer.js').createWorldRenderer>,
 *   atlas: { indexOf: (char: string) => number },
 *   tier: 'low' | 'mid' | 'high',
 *   canvas: HTMLCanvasElement,
 *   scrim: HTMLElement | null,
 *   surroundings?: ReturnType<typeof import('./surroundings.js').createSurroundings> | null,
 * }} deps
 */
export function createHomeWorld({ renderer, atlas, tier, canvas, scrim, surroundings = null }) {
  /** @type {Route['road'] | undefined} */
  let builtFor;
  /** @type {string | undefined} */
  let activeStop;
  /** @type {Element | null} */
  let title = null;
  function clearTitle() {
    title?.removeAttribute('data-arrived');
    title = null;
    activeStop = undefined;
  }
  /** @type {ReturnType<typeof spanRange>} */
  let bridge = null;
  /** The road's whole world, while it is drawn cut around the camera, and where it was last cut. */
  /** @type {ReturnType<typeof buildRoadWorld> | null} */
  let whole = null;
  /** @type {[number, number] | null} */
  let cutAt = null;

  /** The flight claimed through the bus, once resolved, and the track version it was placed for. */
  /** @type {string | null} */
  let claimed = null;
  /** @type {ReturnType<typeof resolveTransform> | null} */
  let resolved = null;
  let placedFor = -1;
  let flightKey = '';

  /**
   * A jump along the rail while it plays (2026-11-26, Phase 2, `jump.js`): where it is going, when it
   * started, whether the page has moved yet, the camera it left from, how much of the world showed then,
   * and who to tell once the page is there.
   * @type {(import('./jump.js').Jump & { from: Camera, shown: number, onArrive?: () => void }) | null}
   */
  let jumping = null;
  /** Ripple activation on the last frame. */
  let groundShown = 0;
  /** The page's furthest scroll, so a jump never asks for more. @param {number} y */
  const reachable = (y) => Math.min(Math.max(0, document.documentElement.scrollHeight - window.innerHeight), Math.max(0, y));
  /** @type {import('./jump.js').JumpHandler} */
  const jump = (y, onArrive) => {
    const from = renderer.lastCamera;
    // Nothing drawn yet to drive out of: the page simply moves.
    if (!from) {
      glideTo(reachable(y), { instant: true });
      onArrive?.();
      return;
    }
    // A new target during a jump is where it lands: before the swap the page has not moved yet; after
    // it, the page moves again and the camera goes on coming in.
    if (jumping) {
      jumping.y = y;
      jumping.scrolled = false;
      jumping.onArrive = onArrive;
      return;
    }
    const shown = parseFloat(canvas.style.opacity);
    jumping = { start: performance.now(), y, scrolled: false, from, shown: Number.isFinite(shown) ? shown : 1, onArrive };
  };
  setJumpHandler(jump);
  /** @param {ReturnType<typeof buildRoadWorld>} world */
  const draw = (world) => {
    const placed = renderer.setShapes(world.map((part) => part.shape));
    canvas.dataset.cut = String(world.reduce((sum, part) => sum + part.shape.glyphs.length, 0));
    bridge = spanRange(world, placed);
  };

  /** @param {Route['road']} road */
  const build = (road) => {
    builtFor = road;
    whole = null;
    cutAt = null;
    if (!road) {
      const ridge = surroundings?.opening();
      const world = buildWorld(tier, { gate: gate.code, road: ambient.code, landmark: underfire.code }, 1, ridge?.shape.glyphs.length, !ridge).filter(part => part.name !== 'editor');
      if (ridge) world.push(ridge);
      const placed = renderer.setShapes(world.map((part) => part.shape));
      bridge = spanRange(world, placed);
      return;
    }
    const budget = surroundings ? surroundings.worldBudget(road.door) : undefined;
    const world = placeInk(road.layout, buildRoadWorld(tier, { gate: gate.code, road: ambient.code, stops: road.sources }, 1, { stops: road.stops, layout: road.layout, budget })).filter(part => part.name !== 'editor');
    // Cut around the camera from its first frame on; drawn whole without surroundings.
    if (surroundings) whole = world;
    else draw(world);
  };

  /**
   * Places the claimed flight on its plane through the camera's rest for it.
   * @param {Route} route @param {TrackState} state @param {{ width: number, height: number }} viewport
   */
  const place = (route, state, viewport) => {
    if (!resolved || !claimed) return;
    const prefix = claimed.split(':')[0];
    const stopId = stopForFlight(prefix);
    const landmark = route.road?.layout.landmarks.find((l) => l.stopId === stopId);
    const section = state.sections.find((s) => s.kind === 'rest' && s.stopId === stopId);
    if (!landmark || !section) return;
    const plane = { point: landmark.center, normal: landmark.facing };
    // A pinned rest's camera is still, so its start stands for all of it; a held rest's (your idea, W4)
    // moves with the page, so the flight is placed through the camera where it was launched.
    const at = section.hold === 'visible' ? window.scrollY : section.from;
    renderer.setFlight(toWorldFlight(resolved, { camera: state.track.cameraAt(at), viewport, plane }));
    placedFor = state.version;
    flightKey = claimed;
  };

  return {
    /**
     * Forgets what it built and the flight it placed, so its next frame builds the home's world again
     * (an inner page's stretch drew over the renderer meanwhile, Code World W5a).
     */
    /** Lets go of the surroundings: the cursor's listener and the ground's layer. */
    destroy() {
      clearTitle();
      clearJumpHandler(jump);
      surroundings?.destroy();
    },

    reset() {
      clearTitle();
      builtFor = undefined;
      whole = null;
      cutAt = null;
      claimed = null;
      resolved = null;
      placedFor = -1;
      flightKey = '';
      renderer.setFlight(null);
      jumping = null;
      delete canvas.dataset.jump;
    },

    /**
     * Draws one frame of the home's world.
     * @param {{ route: Route, state: TrackState | null, now: number }} frame
     */
    frame({ route, state, now }) {
      const road = route.road;
      if (road !== builtFor) build(road);
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      // A jump along the rail (2026-11-26): on ahead out of the world it left as that fades, the page
      // moved to the stop at the swap, then in from behind the stop as it fades in.
      /** @type {ReturnType<typeof jumpStep>['drive']} */
      let coming = null;
      let arrive;
      if (jumping) {
        const step = jumpStep(jumping, now);
        if (step.scrollTo !== null) {
          glideTo(reachable(step.scrollTo), { instant: true });
          jumping.scrolled = true;
          arrive = jumping.onArrive;
          jumping.onArrive = undefined;
        }
        if (step.done || !step.drive) {
          jumping = null;
          delete canvas.dataset.jump;
        } else if (step.drive.half === 'out') {
          canvas.dataset.jump = 'out';
          const opacity = jumping.shown * step.drive.alpha;
          canvas.style.opacity = opacity.toFixed(3);
          const away = driveCamera(jumping.from, step.drive.travel);
          surroundings?.frame({ camera: away, now, aspect: viewport.width / viewport.height, shown: groundShown });
          if (opacity > 0) renderer.render(away, now, { underlay: surroundings?.underlay, haze: surroundings?.haze });
          else renderer.lastCamera = away;
          return away;
        } else {
          canvas.dataset.jump = 'in';
          coming = step.drive;
        }
      }
      const y = window.scrollY;
      const onTrack = state ? state.track.cameraAt(y) : { eye: /** @type {Vec3} */ ([0, 1.6, 7]), target: /** @type {Vec3} */ ([0, 1.6, 0]), fov: 45 };
      const camera = coming ? driveCamera(onTrack, coming.travel) : onTrack;
      // The road cut around the camera, and cut again once it has travelled far enough.
      if (surroundings && whole && road && (!cutAt || Math.hypot(camera.eye[0] - cutAt[0], camera.eye[2] - cutAt[1]) > surroundings.recutAfter)) {
        cutAt = [camera.eye[0], camera.eye[2]];
        draw(surroundings.cut(whole, cutAt, road.layout, road.door));
      }
      const section = state ? state.track.sectionAt(y) : null;
      const sections = state?.sections ?? [];

      // The flight the page has claimed: resolved as the field resolves it, then placed in the world.
      const bus = fieldBus.get();
      const key = bus.transform?.key ?? null;
      if (key !== claimed) {
        claimed = key;
        resolved = null;
        placedFor = -1;
        flightKey = '';
        renderer.setFlight(null);
        const spec = bus.transform;
        if (spec) {
          loadTarget(spec)
            .then((image) => {
              if (claimed !== spec.key) return;
              resolved = resolveTransform(spec, { atlas, budget: flightBudgetFor(tier), image });
            })
            .catch(() => {
              if (claimed === spec.key) claimed = null;
            });
        }
      }
      if (resolved && state && placedFor !== state.version) place(route, state, viewport);
      const progress = bus.transformProgress;
      const flight = flightKey && progress > 0 ? { progress, fade: 1 - smoothstep(FLIGHT_FADE_FROM, 1, progress) } : undefined;

      /** @type {Array<{ start: number, count: number, amount: number }>} */
      const fades = [];
      // Keep the opening still until the headline clears.
      const gateSection = sections.find((s) => s.kind === 'gate');
      const rippleStrength = gateSection ? clamp01((y - gateSection.to) / (RIPPLE_FADE * viewport.height)) : 1;
      // Fade the bridge at the approach and fork.
      if (bridge && !restingBridge(camera.eye[2])) fades.push({ ...bridge, amount: bridgeLight(camera.eye[2]) });
      const building = section?.building;
      const next = building ? section?.stopId : undefined;
      if (next !== activeStop || (title && !title.isConnected)) {
        title?.removeAttribute('data-arrived');
        activeStop = next;
        title = next ? document.querySelector(`[data-building="${CSS.escape(next)}"] button[data-world-target]`) : null;
        title?.setAttribute('data-arrived','');
      }
      // A chapter jump can focus the title only after it becomes visible.
      arrive?.();

      // The world fades out over the screen before the brief (W4); faded out, it is not drawn at all.
      const shown = (state ? state.track.fadeAt(y) : 1) * (coming ? coming.alpha : 1);
      canvas.style.opacity = shown.toFixed(3);
      groundShown = rippleStrength;
      surroundings?.frame({ camera, now, aspect: viewport.width / viewport.height, shown: rippleStrength,
        clearance: state?.track.clearanceAt(y) ?? 0,
        flyby: road?.door === 'a' ? crossing(sections,y) : 0,
        reading: !!road && readingCityChapter(sections, y, viewport.height) });
      // While a flight plays at a stop, it is dimmed behind the stop's words (2026-11-26, `wordsRect.js`).
      const wordsBox = flight && section?.kind === 'rest' && section.stopId ? document.querySelector(`[data-world-stop="${CSS.escape(section.stopId)}"] [data-world-words]`) : null;
      const words = wordsBox ? wordsRectNdc(wordsBox.getBoundingClientRect(), viewport) : NO_WORDS;
      if (shown > 0) renderer.render(camera, now, { fades, flight, underlay: surroundings?.underlay, haze: surroundings?.haze, words });

      const data = canvas.dataset;
      data.page = 'home';
      if (road) data.road = road.door;
      else delete data.road;
      data.section = section ? `${section.kind}${section.stopId ? `:${section.stopId}` : ''}` : 'road';
      if (flight) {
        data.flight = flightKey;
        data.flightProgress = progress.toFixed(3);
      } else {
        delete data.flight;
        delete data.flightProgress;
      }
      const landmark = section?.kind === 'rest' ? road?.layout.landmarks.find((l) => l.stopId === section.stopId) : undefined;
      if (landmark) {
        const rect = landmarkRect(camera, viewport, building && road ? facade(road.layout,landmark) : landmark);
        data.restRect = [rect.left, rect.top, rect.width, rect.height].map((v) => v.toFixed(1)).join(',');
      } else {
        delete data.restRect;
      }
      if (words !== NO_WORDS) data.wordsRect = words.map((v) => v.toFixed(3)).join(',');
      else delete data.wordsRect;
      data.progress = state ? state.track.progressAt(y).toFixed(3) : '0.000';
      if (scrim) scrim.style.opacity = !building && section?.kind === 'rest' ? shown.toFixed(3) : '0';
      return camera;
    },
  };
}
