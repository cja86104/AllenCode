// @ts-check
import {useRef, useState} from 'react';
import {catalog} from '../../data/catalog.js';
import './OpeningInspector.css';
import './HelmStudy.css';

const product = catalog.find(item => item.slug === 'founders-helm');
const tools = product?.modules ?? [];

/** @param {number} index */
const number = index => String(index + 1).padStart(2,'0');

export default function HelmStudy() {
  const dialog = useRef(/** @type {HTMLDialogElement|null} */ (null));
  const [index, select] = useState(0);
  if (!product?.url || !tools.length) return null;
  const tool = tools[index];
  const step = 360 / tools.length;
  return <>
    <button className="inspect-launch mono" type="button" aria-haspopup="dialog" onClick={event=>{
      event.currentTarget.focus({preventScroll:true});
      dialog.current?.showModal();
    }}>Explore {tools.length} tools <span aria-hidden="true">↗</span></button>
    <dialog className="inspect-window" ref={dialog} aria-labelledby="helm-title" data-lenis-prevent=""
      onClose={()=>select(0)}>
      <header>
        <h2 id="helm-title" className="font-serif-display">{product.name}</h2>
        <button type="button" aria-label="Close workspace" onClick={()=>dialog.current?.close()}>×</button>
      </header>
      <div className="helm-study">
        <div className="helm-dial mono" role="group" aria-label="Choose a workspace tool">
          <div aria-hidden="true" className="helm-bearing" style={{transform:'rotate('+step*index+'deg)'}} />
          <span aria-hidden="true">{tool.name}</span>
          {tools.map((item,i)=>{
            const angle = i * step * Math.PI / 180;
            return <button key={item.name} type="button" title={item.name}
              aria-label={number(i)+' '+item.name} aria-pressed={index===i} onClick={()=>select(i)}
              style={{left:(50+40*Math.sin(angle))+'%',top:(50-40*Math.cos(angle))+'%'}}>
              {number(i)}
            </button>;
          })}
        </div>
        <div className="helm-info">
          <div className="helm-nav mono">
            <button type="button" aria-label="Previous tool" onClick={()=>select((index+tools.length-1)%tools.length)}>←</button>
            Tool {number(index)} / {tools.length}
            <button type="button" aria-label="Next tool" onClick={()=>select((index+1)%tools.length)}>→</button>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h3 className="font-serif-display">{tool.name}</h3>
            <p>{tool.desc}</p>
            <p className="mono">{tool.featureList}</p>
          </div>
          <a href={product.url} target="_blank" rel="noopener noreferrer">Visit Founders Helm ↗<span className="sr-only"> (opens in a new tab)</span></a>
        </div>
      </div>
    </dialog>
  </>;
}
