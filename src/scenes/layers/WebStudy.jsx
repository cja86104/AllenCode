// @ts-check
import {useLayoutEffect, useRef, useState} from 'react';
import {BUILDER} from '../../content/builderStory.js';
import './OpeningInspector.css';
import './WebStudy.css';

function Workbench() {
  const [width,setWidth] = useState(390);
  const frame = useRef(/** @type {HTMLDivElement|null} */ (null));
  const page = useRef(/** @type {HTMLDivElement|null} */ (null));
  useLayoutEffect(()=>{
    const host = frame.current;
    const sheet = page.current;
    if (!host || !sheet) return;
    function fit() {
      if (!host || !sheet || !sheet.offsetWidth) return;
      const scale = Math.min(1,host.clientWidth/sheet.offsetWidth);
      sheet.style.transform = 'scale('+scale+')';
      host.style.height = Math.ceil(sheet.offsetHeight*scale)+'px';
    }
    fit();
    let pending = 0;
    const resize = new ResizeObserver(()=>{
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(fit);
    });
    const viewport = host.closest("dialog");
    if (viewport) resize.observe(viewport);
    resize.observe(sheet);
    return ()=>{
      resize.disconnect();
      cancelAnimationFrame(pending);
    };
  },[]);
  return <>
    <div className="web-controls mono">
      <div>
        {[390,768,1280].map((size,i)=><button key={size} type="button" aria-pressed={size===width}
          onClick={()=>setWidth(size)}>{['Phone','Tablet','Desktop'][i]}</button>)}
      </div>
      <input type="range" aria-label="Layout width" min="320" max="1440" value={width}
        aria-valuetext={width+' pixels'} onChange={event=>setWidth(event.currentTarget.valueAsNumber)} />
      <span>{width} px</span>
    </div>
    <div className="web-mat">
      <div ref={frame} className="web-frame">
        <div ref={page} className="web-sheet" style={{width}}>
          <article>
            <img src={BUILDER.photo.src} alt={BUILDER.photo.alt} width={BUILDER.photo.width} height={BUILDER.photo.height} />
            <div>
              <p className="mono">01 / {BUILDER.eyebrow}</p>
              <h3 className="font-serif-display">{BUILDER.title}</h3>
              <p>{BUILDER.body}</p>
            </div>
          </article>
        </div>
      </div>
      <p>Drag to resize the story. Wider layouts scale down to fit your screen.</p>
    </div>
  </>;
}

export default function WebStudy() {
  const dialog = useRef(/** @type {HTMLDialogElement|null} */ (null));
  const [open,setOpen] = useState(false);
  return <>
    <button type="button" className="inspect-launch mono" aria-haspopup="dialog" onClick={event=>{
      event.currentTarget.focus({preventScroll:true});
      setOpen(true);
      dialog.current?.showModal();
    }}>Resize the story <span aria-hidden="true">&#8599;</span></button>
    <dialog className="inspect-window web-window" ref={dialog} aria-labelledby="web-title" data-lenis-prevent=""
      onClose={()=>setOpen(false)}>
      <header>
        <h2 id="web-title" className="font-serif-display">One story, every screen</h2>
        <button type="button" aria-label="Close layout" onClick={()=>dialog.current?.close()}>&times;</button>
      </header>
      {open && <Workbench />}
    </dialog>
  </>;
}
