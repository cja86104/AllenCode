// @ts-check
import studio from '../../tools/blender/studio.json';
import RoomCanvas from './RoomCanvas.jsx';
import {vertex,fragment} from './studioShaders.js';
import './DesignStudio.css';

/** @type {import('./RoomCanvas.jsx').Room} */
const room={
  name:'studio', geometry:studio.columns, vertex, fragment, vertices:36,
  entries:studio.ids.map(slug=>({slug})), selector:'article[data-template]', marker:'roomTemplate',
  filterKey:'data-template',
  view:(w,a)=>[w>=960 ? .5:0,w>=960 ? -.02:.53,Math.min(w>=960 ? 2.05:.94,a*(w>=960 ? 1.17:1.94))],
  focus:w=>w>=960 ? .5:.62,
  position:level=>level,
};

export default function DesignStudio(){
  return <RoomCanvas room={room} />;
}
