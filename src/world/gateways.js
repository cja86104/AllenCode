// @ts-check
import arches from '../../tools/blender/gateways.json';

// Architecture shares the city buffer. Negative IDs distinguish the two entrances.
export const portals = arches.flatMap((ribs, side) => ribs.flatMap(rib => {
  const data = [];
  for (let i = 4; i < rib.length; i += 4) {
    for (let j = 0; j < 4; j++) {
      const n = (j + 1) % 4;
      for (const k of [i-4+j, i-4+n, i+n, i-4+j, i+n, i+j]) {
        data.push(...rib[k], k % 4 === n ? 1 : 0, j, 1, 1, -1-side);
      }
    }
  }
  return data;
}));

let active = 0;
let selected = 0;

/** Keep the chosen arch lit while the camera travels through it.
 * @param {'a'|'b'|null} door */
export function selectEntrance(door) {
  selected = door === 'a' ? -1 : door === 'b' ? -2 : 0;
  return () => { selected = 0; };
}

/** @param {PointerEvent} e */
export function hover(e) {
  if (!(e.target instanceof Element && e.target.closest('button'))) highlight(entranceAt(e));
}
const projection = new Float32Array(16);

/** @param {'a'|'b'|null} door */
export function highlight(door) {
  active = door === 'a' ? -1 : door === 'b' ? -2 : 0;
}

/** @param {Float32Array} matrix */
export function gatewayFrame(matrix) {
  projection.set(matrix);
  return active || selected;
}

/** Project the actual front openings for pointer selection.
 * @param {PointerEvent} event @returns {'a'|'b'|null} */
export function entranceAt(event) {
  if (event.target instanceof Element && event.target.closest('button,a,input,nav,select,textarea,label')) return null;
  const m = projection;
  for (const side of [-1, 1]) {
    const x = 3.85 * side;
    const w = m[3]*x + m[7]*2.6 - m[11]*50 + m[15];
    if (w <= 0) continue;
    const dx = (event.clientX / window.innerWidth * 2 - 1) * w - (m[0]*x + m[4]*2.6 - m[8]*50 + m[12]);
    const dy = (1 - event.clientY / window.innerHeight * 2) * w - (m[1]*x + m[5]*2.6 - m[9]*50 + m[13]);
    if (Math.abs(dx) < 3.1*m[0] && Math.abs(dy) < 2.9*m[5]) return side < 0 ? 'a' : 'b';
  }
  return null;
}
