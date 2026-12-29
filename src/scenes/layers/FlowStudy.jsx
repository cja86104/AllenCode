// @ts-check
import {useRef, useState} from 'react';
import {sketchShapes} from '../../field/layouts.js';
import './OpeningInspector.css';
import './FlowStudy.css';

const journeys = [
  {goal:'Pick up bread', lead:'list', action:'Choose a loaf',
    reason:'Put the menu first. A regular can find today’s loaves and prices without scrolling past the cake portfolio.'},
  {goal:'Order a cake', lead:'gallery', action:'Choose a cake style',
    reason:'Start with the gallery. A customer can point to a design they like before discussing size, date and price.'},
  {goal:'Book a class', lead:'calendar', action:'Find an open date',
    reason:'Lead with the calendar. Someone planning a weekend needs to see which classes fit their schedule.'},
];
/** @type {import('../sketchBlocks.js').SketchBlock[]} */
const blocks = [
  {kind:'header', label:'Navigation'},
  {kind:'hero', label:'Headline'},
  {kind:'list', label:'Bread menu'},
  {kind:'gallery', label:'Cake gallery'},
  {kind:'calendar', label:'Class calendar'},
  {kind:'cta', label:'Next action'},
];
const board = {x:0,y:0,w:360,h:440};

export default function FlowStudy() {
  const dialog = useRef(/** @type {HTMLDialogElement|null} */ (null));
  const [choice,choose] = useState(0);
  const journey = journeys[choice];
  const ordered = [...blocks.slice(0,2), ...blocks.filter(b=>b.kind===journey.lead),
    ...blocks.slice(2).filter(b=>b.kind!==journey.lead)];
  const layout = sketchShapes(ordered,board);
  return <>
    <button type="button" className="inspect-launch mono" aria-haspopup="dialog" onClick={event=>{
      event.currentTarget.focus({preventScroll:true});
      dialog.current?.showModal();
    }}>Shape the flow <span aria-hidden="true">&#8599;</span></button>
    <dialog className="inspect-window" ref={dialog} aria-labelledby="flow-title" data-lenis-prevent=""
      onClose={()=>choose(0)}>
      <header>
        <h2 id="flow-title" className="font-serif-display">One bakery, three visits</h2>
        <button type="button" aria-label="Close design study" onClick={()=>dialog.current?.close()}>&times;</button>
      </header>
      <div className="flow-study">
        <div className="flow-question">
          <p className="mono">01 / Customer intent</p>
          <h3 className="font-serif-display">What brought you to the bakery?</h3>
          <div role="group" aria-label="Customer goal">
            {journeys.map((item,i)=><button type="button" key={item.goal} aria-pressed={i===choice}
              onClick={()=>choose(i)}>{item.goal}</button>)}
          </div>
        </div>
        <div className="flow-map">
          <svg viewBox="0 0 572 440" role="img" aria-label={'Bakery layout: '+ordered.map(b=>b.label).join(', ')}>
            <rect x="1" y="1" width="358" height="438" fill="#101419" stroke="#69727c" />
            {layout.map(({block,box,shapes})=>{
              const first = block.kind===journey.lead;
              return <g key={block.kind} style={{transform:'translateY('+box.y+'px)'}}
                color={first?'#ff974a':'#a0aebb'}>
                {first && <rect x="6" y="-4" width="348" height={box.h+8} fill="#ff87241a" stroke="currentColor" />}
                {shapes.map(({x,y,w,h,tone},i)=><rect key={i} x={x} y={y-box.y} width={w} height={h}
                  fill={tone==='line'?'none':'currentColor'} stroke="currentColor" rx="2" />)}
                <path d={'M360 '+box.h/2+'h22'} stroke="currentColor" />
                <text x="390" y={box.h/2} dy=".35em" fill="currentColor" fontSize="22">{block.label}</text>
              </g>;
            })}
          </svg>
        </div>
        <div className="flow-decision" aria-live="polite" aria-atomic="true">
          <p className="mono">02 / Primary action</p>
          <h4 className="font-serif-display">{journey.action}</h4>
          <p>{journey.reason}</p>
        </div>
      </div>
    </dialog>
  </>;
}
