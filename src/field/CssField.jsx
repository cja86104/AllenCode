// @ts-check
import {useEffect, useRef} from 'react';
import {useCurrentFile} from '../pathbar/pathBarStore.js';
import {DOOR_B_TEMPLATES, SERVICE_CHAPTERS} from '../data/homeOrder.js';
import {products} from '../data/products.js';
import './Studio.css';

const plates = [
  ...['hearth', ...DOOR_B_TEMPLATES.map(t=>t.id), 'done-for-you']
    .map(slug=>({slug,id:'template-'+slug,file:'03_templates/'+slug})),
  {slug:'builder',id:'workshop-print',file:'05_who-builds-it'},
  {slug:'idea',id:'workshop-plan',file:'06_your-idea'},
  {slug:'brief',id:'workshop-letter',file:'07_start'},
  ...SERVICE_CHAPTERS.filter(item=>item.excerptId!=='service-ai-systems')
    .map(({slug,excerptId})=>({slug,id:excerptId,file:'01_services/'+slug})),
  ...products.map(({slug})=>({slug,id:'product-'+slug,file:'02_our-work/'+slug})),
];

/** A permanent, text-free Studio surface. Only the light follows a fine pointer.
 * @param {{children?: import('react').ReactNode}} props
 */
export default function CssField({children}) {
  const file = useCurrentFile();
  const active = plates.find(plate=>plate.file===file);
  const light = useRef(/** @type {HTMLDivElement|null} */ (null));
  useEffect(()=>{
    const node = light.current;
    if (!node || !window.matchMedia) return;
    const allow = window.matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)');
    /** @param {PointerEvent} event */
    function move(event) {
      if (node && allow.matches && event.pointerType==='mouse') {
        node.style.transform = 'translate3d('+event.clientX+'px,'+event.clientY+'px,0)';
      }
    }
    window.addEventListener('pointermove',move,{passive:true});
    return ()=>window.removeEventListener('pointermove',move);
  },[]);
  return (
    <div data-field="css" aria-hidden="true" className="studio-surface pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="studio-metal" data-service-surface={active?.slug} data-inlays={file==='04_how-i-work' || undefined} />
      {file && plates.map(({slug,id})=>(
        <svg key={slug} className="studio-plate" data-plate={slug} data-active={active?.slug===slug}
          viewBox="0 0 1440 920" preserveAspectRatio="none" focusable="false">
          <use href={'/studio-plates.svg#'+id} />
        </svg>
      ))}
      {children}
      <div ref={light} className="studio-light" />
    </div>
  );
}
