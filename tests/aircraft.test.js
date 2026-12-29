// @ts-check
import { expect, it } from 'vitest';
import { banner, crossing, tickerOffset } from '../src/world/aircraft.js';
import model from '../tools/blender/aircraft.json';

it('preserves the approved lettering and keeps the crossing between business chapters', () => {
  expect(banner).toBe('Developed and designed by Chris Allen.  Allen Code Co. Built by curiosity. Proven through creation.');
  const sections = [
    {kind:'rest',stopId:'technical-audits',from:0,to:100},
    {kind:'rest',stopId:'my-teachers-toolbox',from:500,to:600},
  ];
  expect([0,100,200,300,400,500,600].map(y=>crossing(sections,y))).toEqual([0,0,.25,.5,.75,0,0]);
  expect(crossing(sections.slice(1),300)).toBe(0);
  expect(crossing([{kind:'rest',stopId:'vow',from:100,to:500}],300)).toBe(0);
});

it('moves the lettering with time and wraps at the end of the credit',()=>{
  expect(tickerOffset(0)).toBe(0);
  expect(tickerOffset(1000)).toBeGreaterThan(tickerOffset(500));
  expect(tickerOffset((banner.length+8)*125)).toBe(0);
});

it('exports complete triangles and a propeller from Blender', () => {
  expect(model.some(([finish])=>finish===4)).toBe(true);
  for(const [finish,vertices,indices] of model){
    if(typeof finish!=='number'||!Array.isArray(vertices)||!Array.isArray(indices)) throw Error('Invalid aircraft part');
    expect(vertices.length%3).toBe(0);
    expect(indices.length%3).toBe(0);
    expect(indices.every(i=>Number.isInteger(i)&&i>=0&&i<vertices.length/3)).toBe(true);
  }
});
