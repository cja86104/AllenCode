// @ts-check
import { useEffect, useMemo, useRef } from 'react';
import { useField } from '../field/fieldBus.js';
import { usePrefersReducedMotion } from '../field/environment.js';
import CodeBeside from '../field/CodeBeside.jsx';
import { getExcerpt } from '../content/excerpts/index.js';
import { gateTimeline } from './gateTimeline.js';
import { useSectionProgress } from './useSectionProgress.js';
import {
  HEADLINE_FONT_SIZE_CSS,
  HEADLINE_LINE_HEIGHT,
  HEADLINE_LINES,
} from './headline.js';

/** Approved copy (spec section 4). */
export const GATE_LINE = 'It all starts with an empty file…';
/**
 * The approved headline as the page's h1. The lines keep a space between them so its accessible
 * name reads as one sentence.
 * @param {{ opacity: number, sized: boolean }} props
 */
function Headline({ opacity, sized }) {
  return (
    <h1
      // Pinned, it waits for the scroll to appear; without JavaScript index.html's <noscript> style shows it.
      data-reveal={sized ? true : undefined}
      style={sized ? { opacity, fontSize: HEADLINE_FONT_SIZE_CSS, lineHeight: HEADLINE_LINE_HEIGHT } : { opacity }}
      className={`text-center font-serif-display italic text-white ${sized ? '' : 'text-4xl leading-tight sm:text-5xl lg:text-left'}`}
    >
      {HEADLINE_LINES.map((line, i) => (
        <span key={line} className="block">
          {i > 0 ? ' ' : ''}
          {line}
        </span>
      ))}
    </h1>
  );
}

/** @param {{ includeDrafts: boolean, world?: boolean }} props */
export default function Gate({ includeDrafts, world = false }) {
  return world ? <BridgeOpening /> : <PlainGate includeDrafts={includeDrafts} />;
}

function BridgeOpening() {
  const ref = useRef(/** @type {HTMLElement | null} */ (null));
  const { progress } = useSectionProgress(ref, true);
  const { intro } = gateTimeline(progress);
  const welcomeOpacity = Math.min(1, progress * 2);
  return (
    <section ref={ref} data-chapter="gate" className="relative h-[280vh]">
      <div className="pin-frame sticky top-0 overflow-hidden">
        <p style={{ opacity: intro }} className="mono absolute inset-x-0 top-1/4 px-6 text-center text-xs uppercase tracking-[0.3em] text-white">
          {GATE_LINE}
        </p>
        <div className="absolute inset-0 flex items-center justify-center px-6">
          <Headline opacity={welcomeOpacity} sized />
        </div>
        <p style={{ opacity: welcomeOpacity, visibility: welcomeOpacity ? 'visible' : 'hidden' }} className="mono absolute bottom-8 left-0 right-0 text-center text-xs uppercase tracking-[0.35em] text-white/80">
          Scroll to enter
        </p>
      </div>
    </section>
  );
}

/** @param {{includeDrafts: boolean}} props */
function PlainGate({ includeDrafts }) {
  const excerpt = getExcerpt('gate', { includeDrafts });
  const reducedMotion = usePrefersReducedMotion();
  const { mode } = useField();
  const isStatic = reducedMotion || mode === 'static' || !excerpt;
  const sectionRef = useRef(/** @type {HTMLElement | null} */ (null));
  const pin = useRef(/** @type {HTMLDivElement | null} */ (null));
  const { progress } = useSectionProgress(sectionRef, !isStatic, pin);

  if (isStatic || !excerpt) {
    return (
      <section data-chapter="gate" className="relative mx-auto max-w-6xl px-6 pb-16 pt-24 md:pt-32 lg:px-10">
        <p className="mono mb-10 text-xs uppercase tracking-[0.3em] text-white">{GATE_LINE}</p>
        {excerpt ? (
          <CodeBeside excerpt={excerpt} result={<Headline opacity={1} sized={false} />} />
        ) : (
          <Headline opacity={1} sized={false} />
        )}
      </section>
    );
  }

  const shift = Math.min(1, Math.max(0, (progress - .18) / .54));
  const turn = shift * shift * (3 - 2 * shift);

  return (
    <section ref={sectionRef} data-chapter="gate" data-noscript-unpin className="source-gate">
      <div ref={pin} className="pin-frame sticky top-0 overflow-hidden">
        <SourcePrint excerpt={excerpt} turn={turn} />
      </div>
      <h1 className="sr-only">{HEADLINE_LINES.join(' ')}</h1>
    </section>
  );
}

/** @param {{excerpt: import('../content/excerpts/index.js').Excerpt, turn:number, preview?:boolean}} props */
export function SourcePrint({excerpt, turn, preview = false}) {
  const ink = useMemo(() => texture(excerpt.code), [excerpt]);
  const press = useRef(0);
  useEffect(()=>()=>window.clearTimeout(press.current),[]);
  /** @param {import('react').PointerEvent<HTMLDivElement>} event */
  function clearLens(event) {
    window.clearTimeout(press.current);
    delete event.currentTarget.dataset.inspect;
  }
  return (
    <div className="source-print" onPointerMove={event=>{
      if (event.pointerType!=='touch' || event.currentTarget.hasAttribute('data-inspect')) {
        inspect(event.currentTarget,event.clientX,event.clientY);
      }
    }} onPointerDown={event=>{
      const {currentTarget,clientX,clientY,pointerType} = event;
      if (pointerType!=='touch') return inspect(currentTarget,clientX,clientY);
      // A swipe cancels the pending press before the lens can flash on screen.
      clearLens(event);
      press.current = window.setTimeout(()=>inspect(currentTarget,clientX,clientY),220);
    }}
      onPointerLeave={clearLens} onPointerCancel={clearLens}
      onPointerUp={event => { if (event.pointerType !== 'mouse') clearLens(event); }}>
      <svg className="source-orbit" viewBox="-200 -200 400 400" aria-hidden="true"
        style={{ transform: 'rotate(' + turn * 56 + 'deg)' }}>
        {Array.from({length:32}, (_,i) =>
          <ellipse key={i} rx="177" ry="74" transform={'rotate(' + i*4 + ')'} />)}
      </svg>
      <div className="source-index mono">
        <p>{GATE_LINE}</p>
        <span aria-hidden="true">{turn < .5 ? '01' : '02'} / 02</span>
      </div>
      <div className="source-type">
        {['Built by','Proven through'].map((line,i) => {
          const offset = i - turn;
          return (
            <div key={line} className="source-phrase" style={{
              opacity: 1 - Math.abs(offset),
              transform: 'translateY(' + offset*100 + '%)',
            }}>
              {[true,false].map(pattern => (
                <div key={String(pattern)} aria-hidden={pattern} style={pattern ? ink : undefined}>
                  <b>{line}</b>{' '}
                  <em className="font-serif-display">{i ? 'creation' : 'curiosity'}<span>.</span></em>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <div className="source-baseline mono">
        {preview ? <span>Allen Code Co.</span> : <a href="#choose-path">Scroll to enter <span aria-hidden="true">&darr;</span></a>}
        <span aria-hidden="true">src/{excerpt.file}</span>
      </div>
    </div>
  );
}

/** @param {HTMLDivElement} el @param {number} x @param {number} y */
function inspect(el,x,y) {
  const box = el.querySelector('.source-type')?.getBoundingClientRect();
  if (!box) return;
  const scale = el.getBoundingClientRect().width / el.offsetWidth || 1;
  el.style.setProperty('--lens-x', (x - box.left) / scale + 'px');
  el.style.setProperty('--lens-y', (y - box.top) / scale + 'px');
  el.dataset.inspect = '';
}

/** @param {string} code */
function texture(code) {
  const lines = code.replaceAll('&','&amp;').replaceAll('<','&lt;').split('\n').filter(Boolean);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="'+lines.length*12+'"><g fill="#ff9147" font-family="monospace" font-size="10">'+
    lines.map((line,i)=>'<text x="0" y="'+(i*12+10)+'">'+(line+'  ').repeat(Math.ceil(75/line.length))+'</text>').join('')+'</g></svg>';
  return { backgroundImage: 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")' };
}
