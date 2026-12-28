// @ts-check
import geometry from '../../tools/blender/showroom.json';
import { catalog } from '../data/catalog.js';
import RoomCanvas from './RoomCanvas.jsx';
import { vertex,fragment } from './showroomShaders.js';
import './Showroom.css';

/** @type {import('./RoomCanvas.jsx').Room} */
const showroom = {
  name:'showroom', geometry, vertex, fragment, entries:catalog,
  selector:'article[data-product-card]', marker:'roomProduct', vertices:72,
  view:(w,aspect)=>[w>=960 ? .52:0,w>=960 ? 0:.575,Math.min(w>=960 ? 2.05:.76,aspect*(w>=960 ? 1.32:1.68))],
  focus:w=>w>=960 ? .5:.67,
  position:level=>{
    // Hold the camera at the plinth while its card is centered.
    const t=Math.max(0,Math.min(1,(level%1-.28)/.44));
    return Math.floor(level)+t*t*(3-2*t);
  },
};

export default function Showroom(){
  return <RoomCanvas room={showroom} />;
}
