// @ts-check
import { useWorldPage } from '../world/worldSwitch.js';
import ProductCard from '../components/ProductCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import usePageMeta from '../hooks/usePageMeta.js';
import { catalog } from '../data/catalog.js';
import { breadcrumbs } from '../seo/structuredData.js';

/** The page's own structured data (2026-11-26). */
const PAGE_LD = Object.freeze([breadcrumbs([{ name: 'Products', path: '/products' }])]);

export default function Products() {
  const showroom = useWorldPage() === 'showroom';
  usePageMeta(
    'Products — Allen Code Co.',
    'Live products built and shipped by Allen Code Co.: My Teachers Toolbox, UnderFire AI, Founders Helm, and Crew Advisors.',
    { jsonLd: PAGE_LD },
  );

  return (
    <div className="px-6 pb-24 lg:px-10">
      <div data-products className="mx-auto max-w-7xl">
        {showroom ? <PageHeader
          path="products"
          eyebrow="Products"
          title="Live in the market, built to survive scrutiny."
          lede="Every product here is either live and generating revenue, or deliberately kept private. Nothing shown below is a prototype."
        /> : (
          <header className="collection-intro">
            <p className="mono">Allen Code Co. / Products</p>
            <h1>Inside the products.</h1>
            <p>Four tools for planning a class, preparing for an interview and running a business.</p>
          </header>
        )}
        <div className={showroom ? 'mt-6 grid gap-6 sm:grid-cols-2' : 'collection'}>
          {catalog.map((product, i) => (
            <ProductCard showroom={showroom} key={product.slug} product={product} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
