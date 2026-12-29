// @ts-check
import {products} from '../data/products.js';
import './StudioPlates.css';

const surfaces = new Map([
  ['/services','service-immersive'],
  ['/products','workshop-plan'],
  ['/templates','template-hearth'],
  ['/about','workshop-print'],
  ['/contact','workshop-letter'],
]);
for (const {slug} of products) surfaces.set('/products/'+slug,'product-'+slug);
const engravings = [...new Set(surfaces.values())];

/** @param {{path:string}} props */
export default function PagePlate({path}) {
  const id = surfaces.get(path);
  if (!id) return null;
  // Keep the same SVG nodes across navigation so even a rapid reversal can
  // transition from the current opacity without restarting the artwork.
  return engravings.map(engraving=>(
    <svg key={engraving} className="studio-plate" data-page-plate={id===engraving ? engraving : undefined}
      data-active={id===engraving}
      viewBox="0 0 1440 920" preserveAspectRatio="none" focusable="false">
      <use href={'/studio-plates.svg#'+engraving} />
    </svg>
  ));
}
