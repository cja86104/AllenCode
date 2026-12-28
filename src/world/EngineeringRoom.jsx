// @ts-check
import geometry from '../../tools/blender/engineering.json';
import { services } from '../data/services.js';
import { SERVICE_CHAPTERS } from '../data/homeOrder.js';
import { getExcerpt } from '../content/excerpts/index.js';
import { vertex, fragment } from './engineeringShaders.js';
import './EngineeringRoom.css';
import RoomCanvas from './RoomCanvas.jsx';

function sourceAtlas() {
  const sheet = document.createElement('canvas');
  sheet.width = 1024;
  sheet.height = services.length * 48;
  const ctx = sheet.getContext('2d');
  if (!ctx) throw new Error('Cannot draw source lettering');
  ctx.fillStyle = 'white';
  ctx.font = 'bold 31px monospace';
  services.forEach(({slug}, i) => {
    const chapter = SERVICE_CHAPTERS.find(c => c.slug === slug);
    // Chapters without approved source use the same approved background as the field.
    const excerpt = (chapter && getExcerpt(chapter.excerptId)) ?? getExcerpt('ambient');
    if (!excerpt) throw new Error('Missing approved source for '+slug);
    ctx.fillText(excerpt.code.replace(/\s+/g,' ').trim().slice(0,53), 4, i*48+35);
  });
  return sheet;
}

/** @type {import('./RoomCanvas.jsx').Room} */
const room = {
  name:'engineering', geometry, vertex, fragment, entries:services, atlas:sourceAtlas,
  selector:'article[data-service]', marker:'roomService', vertices:36,
  view:(w,aspect)=>[w>=960 ? .56:.32,w>=960 ? -.05:.12,Math.min(1.51,aspect*(w>=960 ? 1.02:2.18))],
  focus:()=>.5, position:level=>level,
};

export default function EngineeringRoom(){
  return <RoomCanvas room={room} />;
}
