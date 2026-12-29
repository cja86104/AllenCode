// @ts-check
import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight, ChevronDown} from 'lucide-react';
import {services} from '../data/services.js';
import {glideTo} from '../scroll/glide.js';
import './Services.css';

/** @param {number} i */
const number = i => String(i+1).padStart(2,'0');
const compactNames = new Map([
  ['ai-integration','AI Integration'],
  ['acquisition-readiness','Acquisition Readiness'],
]);

function ServiceDrawing() {
  return (
    <svg className="service-drawing" aria-hidden="true" viewBox="0 0 440 280" fill="none">
      <defs>
        <linearGradient id="service-edge" x2="1" y2=".3">
          <stop stopColor="#603b29"/><stop offset=".34" stopColor="#ff9b59"/>
          <stop offset=".58" stopColor="#ffdfae"/><stop offset="1" stopColor="#a55023"/>
        </linearGradient>
      </defs>
      <path d="M10 93 220 5 430 93M10 190 220 275 430 190M220 0V280M38 60V220M402 60V220"
        stroke="#98a4aa" opacity=".48" strokeDasharray="3 5"/>
      {services.map(({slug},i)=>(
        <g key={slug} transform={`translate(0 ${96-i*12})`}>
          <path d="M38 91 220 17 402 91 220 165Z M125 91 220 130 315 91 220 52Z"
            fill="#15191c" fillRule="evenodd" stroke={i===8?'url(#service-edge)':'#66737a'} />
          <path d="M38 91 220 165 402 91" stroke="url(#service-edge)" strokeWidth={i===8?2:1}/>
        </g>
      ))}
    </svg>
  );
}

/** @param {string} slug */
function jump(slug) {
  const target = document.getElementById(slug);
  if (!target) return;
  const inset = parseFloat(getComputedStyle(target).scrollMarginTop);
  target.focus({preventScroll:true});
  glideTo(window.scrollY + target.getBoundingClientRect().top - inset,
    {instant:window.matchMedia('(prefers-reduced-motion: reduce)').matches});
}

export default function ServiceIndex() {
  const [current,setCurrent] = useState(services[0].slug);
  const list = useRef(/** @type {HTMLDivElement|null} */ (null));
  useEffect(()=>{
    const rows = Array.from(list.current?.querySelectorAll('article') ?? []);
    let frame = 0;
    function measure() {
      frame = 0;
      const line = Math.max(200,window.innerHeight*.36);
      const active = rows.find(row=>row.getBoundingClientRect().bottom>line);
      setCurrent(active?.id ?? services[services.length-1].slug);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    const initial = window.location.hash.slice(1);
    if (rows.some(row=>row.id===initial)) jump(initial);
    measure();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    return ()=>{
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
    };
  },[]);
  return (
    <div className="service-book" data-services>
      <header>
        <div>
          <p className="mono">Allen Code Co. / Services</p>
          <h1>Custom work, scoped upfront.</h1>
          <p>Tell me what you want to build or what’s getting in the way. My team and I will agree on the scope, timeline and deposit with you before we start building.</p>
        </div>
        <ServiceDrawing />
      </header>
      <div className="service-directory">
        <nav aria-label="Service index">
          <p className="mono">Services / {services.length.toString().padStart(2,'0')}</p>
          {services.map((s,i)=>(
            <a key={s.slug} href={'#'+s.slug} aria-current={current===s.slug?'location':undefined}
              onClick={event=>{
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                jump(s.slug);
              }}>
              <span className="mono">{number(i)}</span>{s.name}
            </a>
          ))}
        </nav>
        <label className="service-picker">
          <select aria-label="Jump to a service" value={current} onChange={event=>jump(event.target.value)}>
            {services.map((s,i)=><option key={s.slug} value={s.slug}>{number(i)} / {compactNames.get(s.slug) ?? s.name}</option>)}
          </select>
          <ChevronDown size={18} aria-hidden="true"/>
        </label>
        <div ref={list}>
          {services.map((s,i)=>(
            <article key={s.slug} id={s.slug} data-service={s.slug} tabIndex={-1}>
              <p aria-hidden="true" className="service-number mono">{number(i)}</p>
              <h2>{s.name}</h2>
              {s.tagline && <p className="service-tag">{s.tagline}</p>}
              <p className="service-summary">{s.summary}</p>
              <h3 className="mono">Included in the scope</h3>
              <ul>{s.scope.map(item=><li key={item}>{item}</li>)}</ul>
              <p className="service-terms">{s.terms ?? `${s.timeline} · ${s.deposit}`}</p>
              <Link viewTransition to={'/contact?service='+s.slug} aria-label={'Reserve a slot for '+s.name}>
                Reserve a slot <ArrowUpRight size={18} aria-hidden="true"/>
              </Link>
            </article>
          ))}
        </div>
      </div>
      <footer>
        <h2>Not sure what you need?</h2>
        <Link to="/contact" viewTransition>Talk it through with me <ArrowUpRight aria-hidden="true"/></Link>
      </footer>
    </div>
  );
}
