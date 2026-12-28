// @ts-check
import { expect, it } from 'vitest';
import { routeFor } from '../src/world/route.js';
import { places, placeInk } from '../src/world/places.js';
import { buildRoadWorld } from '../src/world/shapes.js';
import ambient from '../src/content/excerpts/ambient.js';
import gate from '../src/content/excerpts/gate.js';
import { worldBudgetFor } from '../src/world/surroundings.js';

for (const door of /** @type {const} */ (['a','b'])) {
  it(`places architecture and volumetric code at each stop on road ${door}`, () => {
    const road = routeFor(door).road;
    if (!road) throw new Error('Missing road');
    const {layout,stops} = road;
    const sites = places(layout);
    const compact = places(layout,true);
    for (const [i,site] of sites.entries()) {
      const build = layout.landmarks[i].stopId==='your-idea';
      for (const {data,count} of [{data:site.data,count:18},{data:compact[i].data,count:9}]) {
        expect(data.filter((v,j)=>j%8===7 && v===-9.5)).toHaveLength(build ? 0 : count*6);
        const reflection = data.indexOf(-8.75,7);
        expect(data.filter((v,j)=>j%8===7 && v===-8.75)).toHaveLength(build ? 0 : 6);
        if (!build) {
          const [fx,,fz] = layout.landmarks[i].facing;
          expect(data[reflection-2]).toBeCloseTo(Math.atan2(fx,fz));
          expect(data[reflection-1]).toBe(site.data[6]);
        }
      }
    }
    expect(sites).toHaveLength(layout.landmarks.length);
    expect(sites.slice(-2).map(s=>s.data[5])).toEqual([6,7]);
    const accents = sites.slice(0,-1).map(s=>s.data[6]);
    expect(new Set(accents).size).toBe(accents.length);
    expect(accents.every(c=>Number.isInteger(c) && c>0 && c<=0xfff)).toBe(true);
    expect(sites[sites.length-1].data.some((v,i)=>i%8===6 && v>.2 && v<10)).toBe(true);
    const parts = placeInk(layout,buildRoadWorld('low',{gate:gate.code,road:ambient.code,stops:road.sources},1,{layout,stops,budget:worldBudgetFor(door,'low')}));
    for (const [i,{data}] of sites.entries()) {
      expect(data.length%24).toBe(0);
      expect(data.every(Number.isFinite)).toBe(true);
      const {stopId,center:[x,,z],facing:[fx,,fz]} = layout.landmarks[i];
      const ink = parts.find(p=>p.name==='landmark:'+stopId)?.shape;
      if (!ink) throw new Error('Missing chapter ink');
      let min=Infinity,max=-Infinity;
      for (let j=0;j<ink.positions.length;j+=3) {
        const d = (ink.positions[j]-x)*fx+(ink.positions[j+2]-z)*fz;
        min=Math.min(min,d);
        max=Math.max(max,d);
      }
      expect(max-min).toBeGreaterThan(4);
    }
  });
}
