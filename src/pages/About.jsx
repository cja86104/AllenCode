// @ts-check
import layout from './aboutLayout.js';
import './About.css';
import { useWorldPage } from '../world/worldSwitch.js';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Reveal from '../components/Reveal';
import Magnetic from '../components/Magnetic';
import { BUTTON, DISPLAY, PANEL } from '../components/PageHeader.jsx';
import { BUILDER } from '../content/builderStory.js';
import usePageMeta from '../hooks/usePageMeta.js';
import { breadcrumbs, person } from '../seo/structuredData.js';

/** The page's own structured data (2026-11-26): Chris, and the way back home. */
const PAGE_LD = Object.freeze([person(), breadcrumbs([{ name: 'About', path: '/about' }])]);

const TIMELINE = [
  {
    year: '2009–2023',
    title: 'Fifteen years in professional kitchens',
    story: 'I started as a line cook and worked my way into kitchen leadership. At the pass, I was responsible for what left the kitchen. I still think about that last check when I’m about to release software.',
    drawing: 'M6 48H90L82 54H14Z M12 44A36 32 0 0 1 84 44Z M43 12V7H53V12 M21 39Q24 23 39 19',
    body: "Line cook to kitchen leadership — where the standard is simple: it either goes out right, or it doesn't go out.",
  },
  {
    year: '2020',
    title: 'Started teaching myself to code',
    story: 'I studied in the mornings before my shifts and again at night. For the next few years, I had a foot in both worlds.',
    drawing: 'M13 46V9H83V46Z M5 50H91L84 56H12Z M38 20L29 28 38 36 M58 20L67 28 58 36 M52 17L44 39',
    body: 'Nights and mornings before shifts, working through fundamentals with no bootcamp and no shortcuts.',
  },
  {
    year: '2022',
    title: 'First paid client build shipped',
    story: 'I built that spreadsheet replacement for a small business. Until then, coding was something I fit around my shifts. That first paid job made me think I could earn a living at it.',
    drawing: 'M9 49V7H63V13 M18 54V15H74V21 M28 58V24H86V58Z M28 33H86 M28 42H86 M28 50H86 M44 33V58 M66 33V58',
    body: 'A small business tool that replaced three spreadsheets — the first proof this could be a real business.',
  },
  {
    year: '2023',
    title: 'Left hospitality full-time',
    story: 'I left the kitchen to run Allen Code Co. full time. I wanted to be the person who hears the problem, designs the solution and sees it through launch.',
    drawing: 'M7 56H89 M22 56V8H71V56 M32 56V15L60 6V48Z M52 32H55 M60 48L83 56',
    body: 'Went all-in on Allen Code Co. as a solo, build-to-sell software studio.',
  },
  {
    year: '2024–Now',
    title: 'Three live products, a fourth in the works, and a growing client roster',
    story: 'I run My Teachers Toolbox, UnderFire AI and Founders Helm alongside my client work. Crew Advisors is the fourth product I’m building.',
    drawing: 'M10 6H43V28H10Z M53 6H86V28H53Z M10 36H43V58H10Z M53 46V36H65 M74 36H86V46 M86 50V58H74 M65 58H53V50 M64 47H75 M69.5 41V53',
    body: 'My Teachers Toolbox, UnderFire AI, Founders Helm, and a private beta — plus a template store and client work running in parallel.',
  },
];

const VALUES = [
  {
    title: 'Ship it clean',
    body: 'Every commit is written like a stranger will read it, because eventually one will — a client, an acquirer, or future me.',
  },
  {
    title: 'No delegation theater',
    body: "I don't sell work I subcontract. If my name is on it, my hands built it.",
  },
  {
    title: 'Built to be sold',
    body: 'Documentation, sane architecture, and real metrics from day one — not bolted on before a raise.',
  },
];

function StudioStory() {
  const { photo } = BUILDER;
  return (
    <div className="studio-story" data-about>
      <header>
        <div className="story-name">
          <p className="mono">Founder &amp; developer / Allen Code Co.</p>
          <h1>Chris Allen</h1>
        </div>
        <figure>
          <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />
        </figure>
        <div className="story-intro">
          <p>My first paid software project replaced three spreadsheets. I was still working in a kitchen.</p>
          <p>Today I run Allen Code Co. on my own. When you tell me what you need, you’re talking to the person who’ll design it, write the code and put it live.</p>
          <Link to="/contact" viewTransition>Work with me <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </header>
      <section className="story-years" aria-labelledby="story-title">
        <div>
          <p className="mono">My story</p>
          <h2 id="story-title">From the line<br /> to the laptop.</h2>
        </div>
        <ol>
          {TIMELINE.map(t=>(
            <li key={t.year}>
              <svg viewBox="0 0 96 64" fill="none" stroke="currentColor" aria-hidden="true">
                <path d={t.drawing} />
              </svg>
              <p className="mono">{t.year}</p>
              <h3>{t.title}</h3>
              <p>{t.story}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="story-close">
        <p className="mono">Working together</p>
        <h2>What you get when you hire me</h2>
        <p>I do the work myself. I write code another developer can follow and document how the pieces fit together. If you bring on a team or sell the business, they’ll have a place to start.</p>
        <div>
          <Link to="/services" viewTransition>Explore services <ArrowUpRight aria-hidden="true" /></Link>
          <a href="mailto:chris@allencodeco.com">chris@allencodeco.com <ArrowUpRight aria-hidden="true" /></a>
        </div>
      </section>
    </div>
  );
}

export default function About() {
  const workbench = useWorldPage() === 'workbench';
  usePageMeta(
    'About — Allen Code Co.',
    'Chris Allen spent fifteen years in hospitality before teaching himself to code and building Allen Code Co., a solo build-to-sell software studio.',
    { jsonLd: PAGE_LD },
  );
  if (!workbench) return <StudioStory />;
  const { photo } = BUILDER;

  return (
    <div className="px-6 pb-24 lg:px-10">
      <style>{layout}</style>
      <div data-about className="mx-auto max-w-7xl">
        <div data-portrait className="grid gap-12 pt-32 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:pt-36">
          <Reveal instant>
            <figure className={`overflow-hidden ${PANEL}`}>
              <p aria-hidden="true" className="mono border-b border-white/10 px-5 py-2.5 text-[11px] tracking-widest text-white/55">
                chris-allen.jpg
              </p>
              <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} className="aspect-[4/5] h-auto w-full object-cover" />
            </figure>
          </Reveal>
          <Reveal instant className="portrait-story">
            <p aria-hidden="true" className="mono text-[11px] tracking-widest text-white/60">
              <span className="text-ember">~/</span>allencode/about
              <span className="gate-cursor" />
            </p>
            <p className="mono mt-6 text-xs uppercase tracking-[0.3em] text-ember">About</p>
            <h1 className={`${DISPLAY} mt-4 text-5xl sm:text-6xl`}>I run one studio. I write every line myself.</h1>
            <p className="mt-6 text-lg text-white/70">
              I&apos;m Chris Allen — a solo developer running Allen Code Co. out of a genuine belief that most software
              doesn&apos;t need a team of twelve, a design sprint, and a launch party. It needs one person who&apos;s good
              enough to build the whole thing and disciplined enough to finish it properly.
            </p>
            <p className="mt-4 text-lg text-white/70">
              Before this, I spent fifteen years in professional kitchens. That job taught me more about shipping
              software than any course did: work under pressure, hit the pass on time, and never let something
              mediocre go out the door with your name on it.
            </p>
            <Magnetic className="mt-8 block w-fit">
              <Link to="/contact" viewTransition className={BUTTON}>
                Work with me <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </Magnetic>
          </Reveal>
        </div>

        <section className="mt-24">
          <Reveal>
            <p className="mono text-xs uppercase tracking-[0.3em] text-ember">Timeline</p>
            <h2 className={`${DISPLAY} mt-4 max-w-2xl text-4xl sm:text-5xl`}>From the line to the laptop.</h2>
          </Reveal>
          <div className={`mt-12 overflow-hidden ${PANEL}`}>
            <p aria-hidden="true" className="mono border-b border-white/10 px-5 py-2.5 text-[11px] tracking-widest text-white/55">
              git log --reverse
            </p>
            <ol className="divide-y divide-white/10">
              {TIMELINE.map((t, i) => (
                <li data-career key={t.year}>
                  <Reveal delay={i * 0.06}>
                    <div className="grid gap-3 px-6 py-7 md:grid-cols-[180px_1fr] md:gap-10">
                      <span className="mono text-sm uppercase tracking-widest text-ember">
                        <span aria-hidden="true" className="mr-2 text-white/55">
                          ●
                        </span>
                        {t.year}
                      </span>
                      <div>
                        <h3 className={`${DISPLAY} text-2xl sm:text-3xl`}>{t.title}</h3>
                        <p className="mt-2 max-w-2xl text-white/65">{t.body}</p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div data-values className="mt-24 grid gap-6 md:grid-cols-3">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.08}>
              <div className={`h-full p-8 ${PANEL}`}>
                <h3 className={`${DISPLAY} text-3xl text-ember`}>{v.title}</h3>
                <p className="mt-3 text-white/65">{v.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
