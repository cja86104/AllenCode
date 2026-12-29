// @ts-check
import { lazy, Suspense, useEffect } from 'react';
import usePageMeta from '../hooks/usePageMeta.js';
import Gate from '../scenes/Gate.jsx';
import Fork from '../door/Fork.jsx';
import { useDoor } from '../door/DoorProvider.jsx';
import ServiceChapters from '../scenes/ServiceChapters.jsx';
import ProductChapters from '../scenes/ProductChapter.jsx';
import HowIWork from '../components/HowIWork.jsx';
import DoorBIntro from '../scenes/DoorBIntro.jsx';
import TemplateChapter from '../scenes/TemplateChapter.jsx';
import DoneForYou from '../scenes/DoneForYou.jsx';
import Builder from '../scenes/Builder.jsx';
import IdeaSketch from '../scenes/IdeaSketch.jsx';
import BriefChapter from '../scenes/BriefChapter.jsx';
import WorldRoadChapters from '../scenes/WorldRoadChapters.jsx';

// The Code World journey loads only when the switch is on (its own chunk; W2.5).
const WorldJourney = lazy(() => import('../scenes/WorldJourney.jsx'));
import { useWorldHome } from '../world/worldSwitch.js';
import { useTrackCurrentFile } from '../pathbar/current.js';
import { useHydrated } from '../ssr/useHydrated.js';

/**
 * The home page: the Source to Screen experience (spec section 4). The shared opening and the fork;
 * once a door is chosen, its chapters, then the builder, the visitor's idea and the brief, which both
 * doors share. Before a choice the page ends at the fork (Chris, 2026-11-09), so the opening stays
 * focused. Only approved excerpts are shown here.
 */
export default function Home() {
  usePageMeta(
    'Allen Code Co. — Built by curiosity. Proven through creation.',
    'Immersive Web Experiences and Intelligent AI Systems, plus custom development, web design and UI/UX — built around your business. Tailored work for small business owners and founders.',
  );
  const { door } = useDoor();
  // Behind `/?world=1` the Code World follows the gate (Code World W1.3; W2 revised, R4).
  const world = useWorldHome();
  // The world-off path bar follows the chapter on screen (Living Source Phase 3).
  useTrackCurrentFile(!world, door);
  // C's layer stack is the world-off chapters' (Living Source Phase 4): once the page knows the world is off, its
  // chunk is asked for ahead of the first chapter, and never with the world on.
  const hydrated = useHydrated();
  useEffect(() => {
    if (hydrated && !world) void import('../scenes/layers/index.js');
  }, [hydrated, world]);

  const opening = (
    <>
      <Gate includeDrafts={false} />

      <section id="choose-path" className="relative z-10 mx-auto flex max-w-5xl flex-col items-center justify-center px-6 py-16 lg:px-10 lg:py-20">
        <p className="mono mb-6 self-start text-xs uppercase tracking-[0.3em] text-ember">Pick a file to open</p>
        <Fork />
      </section>
    </>
  );

  return (
    <>
      {world ? (
        // The Code World (W2 revised, R4): it starts as today does, with the gate's empty file; then the
        // world opening, from the file into the world, down the road to the fork. While the opening's
        // chunk loads, a screen of room holds its place.
        <>
          <div data-world-segment="gate">
            <Gate includeDrafts={false} world />
          </div>
          <Suspense fallback={<div aria-hidden="true" className="h-screen" />}>
            <WorldJourney />
          </Suspense>
        </>
      ) : (
        opening
      )}

      {/* Door A's chapters: in the world, today's chapters along the business road, products first. */}
      {door === 'a' &&
        (world ? (
          <WorldRoadChapters door="a" includeDrafts={false} />
        ) : (
          <>
            <ServiceChapters includeDrafts={false} layers />
            <ProductChapters includeDrafts={false} layers />
            <HowIWork />
          </>
        ))}
      {/* Door B's chapters: in the world, today's chapters along the family road, one per template (W3). */}
      {door === 'b' &&
        (world ? (
          <WorldRoadChapters door="b" includeDrafts={false} />
        ) : (
          <>
            <DoorBIntro includeDrafts={false} layers />
            <TemplateChapter includeDrafts={false} layers />
            <DoneForYou />
          </>
        ))}

      {/* In the world the roads meet at the workshop and your idea (W4), then the world fades out over the
          screen before the brief, which with the footer is the plain page. */}
      {door &&
        (world ? (
          <div data-world-segment="end">
            <BriefChapter />
          </div>
        ) : (
          <>
            <Builder layers />
            <IdeaSketch />
            <BriefChapter />
          </>
        ))}
    </>
  );
}
