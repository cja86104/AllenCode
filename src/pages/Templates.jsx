// @ts-check
import { templateDetails } from '../content/templateDetails.js';
import layout from './studioLayout.js';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, ExternalLink, Layers3, Pause, Play } from 'lucide-react';
import { templates, templateCategories } from '../data/templates.js';
import { templateLoopAlt, templateStatusLabel } from '../data/templateStatus.js';
import Reveal from '../components/Reveal';
import MediaLoop from '../components/MediaLoop.jsx';
import { DISPLAY, PANEL_HOVER } from '../components/PageHeader.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { breadcrumbs } from '../seo/structuredData.js';

/** The page's own structured data (2026-11-26). */
const PAGE_LD = Object.freeze([breadcrumbs([{ name: 'Templates', path: '/templates' }])]);

const READY_COUNT = templates.filter((template) => template.status === 'ready').length;

/**
 * One template presented as a project in the studio catalogue. The preview remains a real,
 * muted MediaLoop; status, destination and demo links come directly from the template data.
 *
 * @param {{ template: (typeof templates)[number] }} props
 */
function TemplateCard({ template }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const isPreviewPlaying = isHovered || isPinned;
  const previewLabel = isPreviewPlaying ? 'Playing · tap to pause' : 'Hover or tap to play';
  const inside = templateDetails(template);
  const ready = template.status === 'ready';
  const file = ready ? `${template.id}/` : `${template.id}.html`;

  return (
    <article
      data-template={template.id}
      className={`group flex h-full min-w-0 flex-col overflow-hidden ${PANEL_HOVER}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-white/[0.025] px-4 py-3 sm:px-5">
        <p aria-hidden="true" className="mono truncate text-[10px] tracking-[0.12em] text-white/45 sm:text-[11px]">
          <span className="text-ember">~/</span>templates/{file}
        </p>
        <span
          className={`mono inline-flex shrink-0 items-center gap-1.5 text-[9px] uppercase tracking-[0.14em] ${
            ready ? 'text-emerald-300/90' : 'text-white/60'
          }`}
        >
          {ready ? <CheckCircle2 size={12} aria-hidden="true" /> : <span className="h-1.5 w-1.5 rounded-full bg-white/30" />}
          {ready ? 'Built' : 'Concept'}
        </span>
      </div>

      <div
        className="relative overflow-hidden border-b border-white/10 bg-black"
        onPointerEnter={(event) => {
          // Touch devices should never start a preview just because a pointer entered.
          if ((event.pointerType === 'mouse' || event.pointerType === 'pen') &&
              window.matchMedia('(any-hover: hover)').matches) setIsHovered(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse' || event.pointerType === 'pen') setIsHovered(false);
        }}
      >
        <MediaLoop
          src={template.previewVideo}
          poster={template.poster}
          alt={templateLoopAlt(template)}
          active={isPreviewPlaying}
          className="aspect-[16/10] w-full"
        />
        <button
          type="button"
          onClick={() => {
            // A mouse hover starts the preview; the first click while hovering pauses it.
            // On touch, this toggles playback because there is no hover state.
            if (isHovered) {
              setIsHovered(false);
              setIsPinned(false);
            } else {
              setIsPinned((playing) => !playing);
            }
          }}
          aria-label={`${previewLabel} — ${template.name} preview`}
          aria-pressed={isPinned}
          className="absolute inset-0 z-10 flex items-end justify-end p-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ember"
        >
          <span className="mono inline-flex min-h-8 items-center gap-2 rounded-full border border-white/20 bg-black/75 px-3 py-1.5 text-[9px] uppercase tracking-[0.13em] text-white/80 shadow-lg backdrop-blur-sm transition-colors group-hover:border-ember/70 group-hover:text-white">
            {isPreviewPlaying ? <Pause size={11} aria-hidden="true" /> : <Play size={11} aria-hidden="true" />}
            {previewLabel}
          </span>
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="mono text-[10px] uppercase tracking-[0.24em] text-ember">{template.category}</p>
        <h2 className={`${DISPLAY} mt-2 text-[clamp(1.65rem,2.5vw,2.25rem)]`}>{template.name}</h2>

        <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Template features">
          {template.tags.map((tag) => (
            <span
              key={tag}
              className="mono rounded-full border border-white/10 bg-white/[0.025] px-2.5 py-1 text-[9px] tracking-wide text-white/55 sm:text-[10px]"
            >
              {tag}
            </span>
          ))}
        </div>

        {inside && (
          <details className="mt-5 border-y border-white/10">
            <summary className="cursor-pointer py-3 text-sm font-semibold text-white/90 marker:text-ember hover:text-ember focus-visible:outline focus-visible:outline-2 focus-visible:outline-ember">
              What’s inside
            </summary>
            <ul className="space-y-3 pb-4 pl-5 text-sm leading-relaxed text-white/75 list-disc marker:text-ember">
              {inside.map(({ name, description }) => (
                <li key={name}><strong className="text-white">{name}</strong> — {description}</li>
              ))}
            </ul>
            {template.storageNote && <p className="pb-4 text-xs leading-relaxed text-white/65">{template.storageNote}</p>}
          </details>
        )}

        <div className="mt-auto flex flex-col gap-4 pt-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="mono flex items-center gap-2 text-[9px] uppercase tracking-[0.15em] text-white/60">
            {ready ? <CheckCircle2 size={12} className="text-emerald-300/80" aria-hidden="true" /> : <Layers3 size={12} aria-hidden="true" />}
            {templateStatusLabel(template)}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/contact?template=${template.id}`}
              viewTransition
              className="mono inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-ember/70 px-4 py-2 text-[10px] uppercase tracking-[0.13em] text-ember transition-colors hover:bg-ember hover:text-night focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ember"
            >
              Ask about this template <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
            {template.demo && (
              <a
                href={template.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="mono inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[10px] uppercase tracking-[0.13em] text-white/70 transition-colors hover:border-white/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ember"
              >
                <span>
                  See the live demo <span className="sr-only">(opens in a new tab)</span>
                </span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Templates() {
  usePageMeta(
    'Templates — Allen Code Co.',
    'Website templates for products, portfolios, families and events. Pick a starting point and I build it out with your words, photos and dates.',
    { jsonLd: PAGE_LD },
  );
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = useMemo(
    () => (activeCategory === 'All' ? templates : templates.filter((template) => template.category === activeCategory)),
    [activeCategory],
  );

  return (
    <div className="px-5 pb-28 sm:px-8 lg:px-10">
      <style>{layout}</style>
      <div data-studio className="mx-auto max-w-[1440px]">
        <header className="pb-12 pt-32 lg:pb-16 lg:pt-36">
          <p aria-hidden="true" className="mono text-[11px] tracking-widest text-white/55">
            <span className="text-ember">~/</span>allencode/templates<span className="gate-cursor" />
          </p>

          <div className="mt-8 grid gap-9 border-b border-white/10 pb-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-end lg:gap-14 lg:pb-12">
            <div>
              <p className="mono text-[10px] uppercase tracking-[0.32em] text-ember sm:text-xs">The studio catalogue</p>
              <h1 className={`${DISPLAY} mt-4 max-w-4xl text-5xl sm:text-6xl lg:text-[5.25rem]`}>
                Start with a direction. <span className="inline-block max-w-full text-white/55">Make it yours.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-white/65 sm:text-lg sm:leading-8">
                A collection of considered starting points, each with its own purpose and personality. Choose a direction;
                I’ll shape the details around your content, your people and the way you work.
              </p>
            </div>

            <aside className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-0 lg:border-l lg:border-white/10 lg:pl-7">
              <div className="border-l border-ember/70 pl-4 py-1 lg:border-l-0 lg:border-b lg:border-white/10 lg:py-4 lg:pl-0">
                <p className="font-serif-display text-4xl italic text-white sm:text-5xl">{templates.length}</p>
                <p className="mono mt-1 text-[9px] uppercase tracking-[0.18em] text-white/60">Design directions</p>
              </div>
              <div className="border-l border-white/20 pl-4 py-1 lg:border-l-0 lg:py-4 lg:pl-0">
                <p className="font-serif-display text-4xl italic text-white sm:text-5xl">{READY_COUNT}</p>
                <p className="mono mt-1 text-[9px] uppercase tracking-[0.18em] text-white/60">Built and ready</p>
              </div>
            </aside>
          </div>
        </header>

        <section aria-label="Browse the template collection">
          <div data-browse className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mono text-[10px] uppercase tracking-[0.25em] text-white/60">Browse by discipline</p>
              <h2 className={`${DISPLAY} mt-1 text-3xl sm:text-4xl`}>Find your starting point.</h2>
            </div>
            <p className="mono text-[10px] uppercase tracking-[0.15em] text-white/60" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'design' : 'designs'} / {activeCategory}
            </p>
          </div>

          <div role="group" aria-label="Filter templates" className="-mx-1 flex flex-wrap gap-2 px-1 pb-2">
            {['All', ...templateCategories].map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
                className={`mono min-h-9 rounded-full border px-3.5 py-2 text-[9px] uppercase tracking-[0.13em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember sm:px-4 sm:text-[10px] ${
                  activeCategory === category
                    ? 'border-ember bg-ember text-night'
                    : 'border-white/15 bg-night/70 text-white/55 hover:border-ember/50 hover:text-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div data-designs className="mt-7 grid items-stretch gap-5 md:grid-cols-2 2xl:grid-cols-3 2xl:gap-6">
            {filtered.map((template, index) => (
              <Reveal key={template.id} delay={(index % 3) * 0.045} instant={index < 2}>
                <TemplateCard template={template} />
              </Reveal>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="mt-16 text-center text-white/50">No templates in this category yet — check back soon.</p>
          )}
        </section>

        <section className="mt-20 border-t border-white/10 pt-9 sm:mt-24 sm:pt-12">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="mono text-[10px] uppercase tracking-[0.25em] text-ember">Have something in mind?</p>
              <h2 className={`${DISPLAY} mt-3 text-4xl sm:text-5xl`}>The best version starts with a conversation.</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/55 sm:text-base">
                Don’t see the exact fit? Tell me what you’re trying to build. We can use one of these as a starting point or take a different direction.
              </p>
            </div>
            <Link
              to="/contact"
              viewTransition
              className="mono inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-ember px-5 py-3 text-[10px] uppercase tracking-[0.15em] text-night transition-colors hover:bg-orange-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ember sm:self-auto"
            >
              Start a project <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
