// @ts-check
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import './BuildingStop.css';

/** The track measures this button to put the building directly behind its lettering.
 * @param {{id:string,kind:import('../world/roads.js').RoadStop['kind'],title:string,to?:string,link?:string,children:import('react').ReactNode}} props */
export default function BuildingStop({id,kind,title,to,link,children}) {
  const dialog = useRef(/** @type {HTMLDialogElement|null} */ (null));
  const template = kind === 'template' && id !== 'hearth';
  const duration = template ? 190 : kind === 'audit' ? 180 : kind === 'unfinished' ? 160 : 220;
  function open() {
    const panel = dialog.current;
    if (!panel || panel.open) return;
    panel.setAttribute('closedby','any');
    panel.showModal();
    panel.scrollTop = 0;
  }
  return (
    <section data-building={id} className="relative" style={{height:duration+'vh'}}
      data-chapter={kind==='portrait'?'builder':kind==='service'||kind==='audit'?id:undefined}
      data-product={kind==='product'||kind==='unfinished'?id:undefined}
      data-door-b-intro={id==='hearth'||undefined}
      data-template-chapter={template||undefined} data-door-b-template={template?id:undefined}>
      <div className="pin-frame sticky top-0 flex items-center justify-center">
        <button type="button" data-world-target className="building-title mono"
          aria-haspopup="dialog" aria-controls={'details-'+id} onClick={open}>
          <span className="building-name">
            <span aria-hidden="true" className="text-ember">&lt;</span>
            {title}
            <span aria-hidden="true" className="text-ember"> /&gt;</span>
          </span>
          <span className="building-action">View details <span aria-hidden="true">+</span></span>
        </button>
      </div>
      <dialog ref={dialog} id={'details-'+id} aria-label={title} data-lenis-prevent className="building-details">
        <article>
          <div className="sticky top-0 z-10 flex justify-end bg-night">
            <button type="button" className="building-close" aria-label="Close details"
              onClick={()=>dialog.current?.close()}>&times;</button>
          </div>
          <div className="px-6 pb-9 sm:px-10">
            {children}
            {to && <Link className="mono mt-7 inline-flex items-center gap-3 text-sm uppercase tracking-widest text-ember hover:underline"
              to={to} onClick={()=>dialog.current?.close()}>{link} <span aria-hidden="true">&rarr;</span></Link>}
          </div>
        </article>
      </dialog>
    </section>
  );
}
