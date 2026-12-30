// @ts-check
import { describe, expect, it } from 'vitest';
import { PHONE_STACK_PX, pinnedPlaces, stageFit } from '../src/scenes/layerSlot.jsx';

describe('where a chapter’s stack sits (Living Source Phase 4)', () => {
  it('on a desktop it leaves room for the tilt: 85 % of the stage, centred', () => {
    const fit = stageFit({ x: 600, y: 100, w: 700, h: 1000 }, 1.6, Number.POSITIVE_INFINITY);
    expect(fit.width).toBeCloseTo(595);
    expect(fit.x).toBeCloseTo(600 + (700 - 595) / 2);
  });

  it('on a phone it is about 320 px wide (rule 7)', () => {
    expect(PHONE_STACK_PX).toBe(320);
    expect(stageFit({ x: 15, y: 300, w: 360, h: 420 }, 1.6, PHONE_STACK_PX).width).toBe(320);
  });

  it('a short stage narrows it so the steps still fit under it', () => {
    const fit = stageFit({ x: 0, y: 0, w: 900, h: 450 }, 1.6, Number.POSITIVE_INFINITY);
    expect(fit.width).toBeCloseTo((450 - 150) * 1.6);
  });

  const text = { x: 0, y: 100, w: 400, h: 400 };
  const stage = { x: 500, y: 90, w: 600, h: 500 };

  it('on a desktop the words and the stage are centred between the header and the frame’s bottom (2026-12-30)', () => {
    const desktop = { viewport: { w: 1280, h: 712 }, floor: 112, text, stage, aspect: 1.6, wordsHeight: 300 };
    expect(pinnedPlaces({ ...desktop, width: 544 })).toEqual({
      words: { top: 412, transform: 'translateY(max(-50%, -300px))' },
      stageTop: 212,
      width: 544,
    });
    // Room kept at the foot moves only the words up; a stage too tall for the frame starts at the header.
    expect(pinnedPlaces({ ...desktop, width: 1024, foot: 60 })).toEqual({
      words: { top: 382, transform: 'translateY(max(-50%, -270px))' },
      stageTop: 112,
      width: 1024,
    });
  });

  const phone = { viewport: { w: 390, h: 844 }, floor: 0, text, stage: { ...stage, y: 372 }, aspect: 1.6, width: 320 };

  it('on a phone the spare room is shared above, between and below while the words fit', () => {
    // 844 - 372 - 260 = 212 under the steps, 28 above the words: 184 to share.
    const places = pinnedPlaces({ ...phone, wordsHeight: 200 });
    expect(places.width).toBe(320);
    expect(places.words.top).toBeCloseTo(100 + 184 / 3);
    expect(places.words.top - 72, 'as much above as below').toBeCloseTo(844 - places.stageTop - 260);
  });

  it('on a phone too short for both, the picture shrinks so the words and its tilted source clear each other (2026-12-30)', () => {
    for (const [h, wordsHeight, foot] of [[664, 311, 64], [553, 235, 64], [664, 296, 0]]) {
      const places = pinnedPlaces({ ...phone, viewport: { w: 390, h }, stage: { ...stage, y: 0.44 * h }, wordsHeight, foot });
      expect(places.width, `${h}`).toBeLessThan(320);
      expect(places.width, `${h}`).toBeGreaterThan(60);
      const end = places.stageTop + places.width / 1.6 + 60;
      expect(places.words.top).toBeGreaterThanOrEqual(72);
      expect(places.stageTop - places.words.top - wordsHeight).toBeGreaterThanOrEqual(12 + 0.2 * places.width - 0.01);
      expect(end).toBeLessThanOrEqual(h - foot);
    }
  });
});
