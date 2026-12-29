// @ts-check
import { useRef, useState } from 'react';
import { getExcerpt } from '../../content/excerpts/index.js';
import { SourcePrint } from '../Gate.jsx';
import './OpeningInspector.css';

const layers = [
  ['Orbit', '32 ellipses turn together as you scroll.'],
  ['Type', 'Move over the letters or press and hold to see the source inside.'],
  ['Frame', 'The file name stays put while the page number follows the headline.'],
];

export default function OpeningInspector() {
  const dialog = useRef(/** @type {HTMLDialogElement | null} */ (null));
  const [open, setOpen] = useState(false);
  const [spread, setSpread] = useState(0);
  const [scroll, setScroll] = useState(0);
  const [visible, setVisible] = useState([true,true,true]);
  const excerpt = getExcerpt('gate', { includeDrafts: false });
  if (!excerpt) return null;

  return (
    <>
      <button className="inspect-launch mono" type="button" aria-haspopup="dialog" onClick={event => {
        // Safari does not focus tapped buttons before the dialog saves its return target.
        event.currentTarget.focus({preventScroll:true});
        setOpen(true);
        dialog.current?.showModal();
      }}>Explore layers <span aria-hidden="true">&#8599;</span></button>
      <dialog className="inspect-window" aria-labelledby="inspect-title" ref={dialog} data-lenis-prevent=""
        onClose={() => setOpen(false)}>
        <header>
          <h2 id="inspect-title" className="font-serif-display">Inside the opening</h2>
          <button type="button" aria-label="Close layers" onClick={() => dialog.current?.close()}>&times;</button>
        </header>
        {open && <div className="inspect-body">
          <div className="inspect-board" ref={el => el?.style.setProperty('--spread',String(spread/100))}
            data-orbit={visible[0]} data-type={visible[1]} data-frame={visible[2]}>
            <SourcePrint excerpt={excerpt} turn={scroll/100} preview />
          </div>
          <div className="inspect-controls">
            <label>Separate layers <span>{spread}%</span>
              <input type="range" aria-label="Separate layers" value={spread} onChange={e=>setSpread(e.currentTarget.valueAsNumber)} />
            </label>
            <label>Headline transition <span>{scroll}%</span>
              <input type="range" aria-label="Headline transition" value={scroll} onChange={e=>setScroll(e.currentTarget.valueAsNumber)} />
            </label>
            {layers.map(([name,description],i) =>
              <button type="button" key={name} aria-pressed={visible[i]} aria-label={name}
                onClick={()=>setVisible(state=>state.map((v,j)=>j===i ? !v : v))}>
                <strong>{name}</strong> <span className="mono">{visible[i] ? 'On' : 'Off'}</span>
                <small>{description}</small>
              </button>)}
            <button className="inspect-reset mono" type="button" onClick={()=>{
              setSpread(0);
              setScroll(0);
              setVisible([true,true,true]);
            }}>Reset opening</button>
          </div>
        </div>}
      </dialog>
    </>
  );
}
