// @ts-check
import { products } from '../data/products.js';
import { ProductText } from './ProductChapter.jsx';
import { ServiceText } from './ServiceChapters.jsx';
import HowIWork from '../components/HowIWork.jsx';
import { templates } from '../data/templates.js';
import { services } from '../data/services.js';
import BuildingStop from './BuildingStop.jsx';
import { lazy, Suspense } from 'react';
import { TemplateText } from './TemplateChapter.jsx';
import DoneForYou from './DoneForYou.jsx';
import { BuilderText } from './Builder.jsx';
import IdeaSketch from './IdeaSketch.jsx';
import { businessRoadStops, familyRoadStops } from '../world/roads.js';

// Both roads use their first approach for the welcome.
const Welcome = lazy(() => import('./TemplateWelcome.jsx'));
// Fetch the expanded stories only when the family road mounts.
const RoadTemplate = lazy(() => import('../content/roadStories.js').then(({ roadStories }) => ({
  /** @param {{template: (typeof templates)[number]}} props */
  default: ({ template }) => <TemplateText template={template} story={roadStories[template.id]} />,
})));

/**
 * Scroll of road before each of a door's road chapters, while the camera travels to its landmark: both
 * roads' stops stood three times as far apart as they did (business 2026-11-16, family 2026-11-17), so
 * three times the scroll, at the same pace; the business road then about a quarter shorter (Chris,
 * 2026-11-26; 32 units for 42), so as much less scroll: 80vh for every 14 units of road (`roadStepFor`
 * in roadLayout.js), 80 × 32 / 14 for the business road.
 */
const ROAD_BEFORE = Object.freeze({ a: `${(80 * 32) / 14}vh`, b: '240vh' });
/** The road before your idea, on the shared road (the same for both doors). */
const MEETING_BEFORE = '80vh';
/** The road before the workshop: the bend where the roads meet is about three ordinary stretches (W4). */
const ROAD_TO_MEETING = '240vh';
/** A stop of words (done for you) holds on screen this long, so the camera rests on the road there. */
const WORDS_HOLD = '160vh';

/** The 3D roads use the same catalog copy as plain mode, opened from each facade.
 * @param {{ door: 'a' | 'b', includeDrafts: boolean }} props
 */
export default function WorldRoadChapters({ door, includeDrafts }) {
  const stops = door === 'a' ? businessRoadStops({ includeDrafts }) : familyRoadStops({ includeDrafts });
  return (
    <>
      {stops.map((stop, index) => {
        let chapter = null;
        if (stop.kind === 'template') {
          const template = templates.find(t => t.id === stop.id);
          if (template) chapter = (
            <BuildingStop kind={stop.kind} id={stop.id} title={template.name} to="/templates" link="See all templates">
              <Suspense fallback={<TemplateText template={template} />}>
                <RoadTemplate template={template} />
              </Suspense>
            </BuildingStop>
          );
        } else if (stop.kind === 'words') {
          // Shorter than a screen, its words would give the camera no rest: they hold in a pinned frame.
          chapter = (
            <section data-words-hold style={{ height: WORDS_HOLD }} className="relative">
              <div className="pin-frame sticky top-0 flex items-center">
                <DoneForYou />
              </div>
            </section>
          );
        } else if (stop.kind === 'product' || stop.kind === 'unfinished') {
          const product = products.find((p) => p.slug === stop.id);
          if (product) chapter = (
            <BuildingStop kind={stop.kind} id={stop.id} title={product.name} to={`/products/${product.slug}`} link="Explore product">
              <ProductText product={product} countT={1} />
            </BuildingStop>
          );
        } else if (stop.kind === 'service' || stop.kind === 'audit') {
          const service = services.find(s => s.slug === stop.id);
          if (service) chapter = (
            <BuildingStop kind={stop.kind} id={stop.id} title={service.name} to="/services" link="View services">
              <ServiceText service={service} />
            </BuildingStop>
          );
        } else {
          chapter = <HowIWork />;
        }
        if (!chapter) return null;
        return (
          <div key={stop.id}>
            <div aria-hidden={index !== 0} style={{ height: ROAD_BEFORE[door] }}>
              {index === 0 && <Suspense fallback={null}><Welcome door={door} /></Suspense>}
            </div>
            <div data-world-segment="rest" data-world-stop={stop.id}>
              {chapter}
            </div>
          </div>
        );
      })}
      {/* Where the roads meet (W4): the workshop, then your idea, held while it is on screen. */}
      <div aria-hidden="true" style={{ height: ROAD_TO_MEETING }} />
      <div data-world-segment="rest" data-world-stop="workshop">
        <BuildingStop kind="portrait" id="workshop" title="The workshop">
          <BuilderText />
        </BuildingStop>
      </div>
      <div aria-hidden="true" style={{ height: MEETING_BEFORE }} />
      <div data-world-segment="rest" data-world-stop="your-idea" data-world-hold="visible">
        <IdeaSketch />
      </div>
    </>
  );
}
