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

/** @param {{path:string}} props */
export default function PagePlate({path}) {
  const id = surfaces.get(path);
  if (!id) return null;
  return (
    <svg className="studio-plate" data-page-plate={id} data-active="true"
      viewBox="0 0 1440 920" preserveAspectRatio="none" focusable="false">
      <use href={'/studio-plates.svg#'+id} />
    </svg>
  );
}
