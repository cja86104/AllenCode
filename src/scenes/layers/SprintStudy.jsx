// @ts-check
import { useRef, useState } from 'react';
import { catalog } from '../../data/catalog.js';
import './OpeningInspector.css';
import './SprintStudy.css';

const product = catalog.find(item => item.slug === 'underfire-ai');

// Drawn against the 1416 x 660 landing capture, in its own coordinate system.
function Wireframe() {
  return (
    <svg viewBox="0 0 1416 660" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M0 76H1416 M63 0V660 M1344 0V660 M758 76V660 M63 187H1344 M63 490H1344"
        opacity=".32" strokeDasharray="7 7" />
      <rect x="64" y="18" width="39" height="39" rx="12" />
      <rect x="1216" y="16" width="128" height="44" rx="16" />
      <rect x="64" y="112" width="255" height="41" rx="20" />
      <path strokeWidth="10" d="M117 38H222 M502 38H568 M600 38H697 M726 38H778 M804 38H840 M1140 38H1189 M1241 38H1318 M88 132H293"/>
      <g opacity=".65">
        <path d="M787 111H1316V618H787Z M787 111L1316 618 M1316 111L787 618" />
        <circle cx="1051" cy="365" r="108" />
      </g>
      <g fill="currentColor" stroke="none" fontFamily="Georgia,serif" fontSize="70" fontWeight="bold">
        <text x="63" y="248" textLength="694" lengthAdjust="spacingAndGlyphs">Master Your Interviews</text>
        <text x="63" y="324">WE PUT YOU</text>
        <text x="63" y="400">UNDER FIRE</text>
        <text x="63" y="476">FIRST</text>
      </g>
      <path strokeWidth="12" opacity=".55" d="M64 536H520 M64 568H589 M64 600H545 M64 632H259" />
    </svg>
  );
}

/** @param {{screen: import('./LayerStack.jsx').Screen}} props */
export default function SprintStudy({screen}) {
  const dialog = useRef(/** @type {HTMLDialogElement|null} */ (null));
  const [open,setOpen] = useState(false);
  const [reveal,setReveal] = useState(42);
  const [tour,setTour] = useState(false);
  if (!product?.url || !product.previewVideo || !product.poster) return null;

  return <>
    <button className="inspect-launch mono" type="button" aria-haspopup="dialog" onClick={event=>{
      event.currentTarget.focus({preventScroll:true});
      setOpen(true);
      dialog.current?.showModal();
    }}>See the sprint <span aria-hidden="true">&#8599;</span></button>
    <dialog className="inspect-window sprint-study" ref={dialog} aria-labelledby="sprint-title" data-lenis-prevent=""
      onClose={()=>{ setOpen(false); setTour(false); setReveal(42); }}>
      <header>
        <h2 className="font-serif-display" id="sprint-title">{product.name}</h2>
        <button type="button" aria-label="Close sprint" onClick={()=>dialog.current?.close()}>&times;</button>
      </header>
      {open && <div className="sprint-content">
        <div className="sprint-story">
          <div className="mono">01 / The idea</div>
          <h3 className="font-serif-display">What if you could rehearse the hardest part of an interview?</h3>
          <p>Give candidates a tough interviewer, let them practice under pressure and show them where their answers fall short.</p>
          <div className="sprint-steps">
            <button type="button" aria-pressed={!tour} onClick={()=>setTour(false)}>02 / Compare designs</button>
            <button type="button" aria-pressed={tour} onClick={()=>setTour(true)}>03 / Product tour</button>
          </div>
          <a href={product.url} target="_blank" rel="noopener noreferrer">Try {product.name} &#8599;<span className="sr-only"> (opens in a new tab)</span></a>
        </div>
        {tour ? <figure>
          <video aria-label="UnderFire AI product walkthrough" controls playsInline muted preload="none"
            poster={product.poster} src={product.previewVideo} />
          <figcaption>Watch the product in use. To practice an interview, open UnderFire AI.</figcaption>
        </figure> : <figure>
          <div className="sprint-compare">
            <Wireframe />
            <img alt={screen.alt} src={screen.src} style={{clipPath:'inset(0 0 0 '+reveal+'%)'}} />
            <span aria-hidden="true" style={{left:reveal+'%'}}>&#8596;</span>
            <input aria-label="Compare wireframe and landing page" type="range" value={reveal}
              aria-valuetext={reveal+'% wireframe, '+(100-reveal)+'% landing page'}
              onChange={event=>setReveal(event.currentTarget.valueAsNumber)} />
          </div>
          <figcaption>Drag the divider to compare a reconstructed wireframe with the actual landing page.</figcaption>
        </figure>}
      </div>}
    </dialog>
  </>;
}
