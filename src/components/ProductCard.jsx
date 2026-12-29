// @ts-check
import { Link, NavLink } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, Lock } from 'lucide-react';
import { productIntro } from '../data/catalog.js';
import Reveal from './Reveal';
import { DISPLAY, PANEL_HOVER } from './PageHeader.jsx';

/**
 * The Studio photograph opens the showcase. The 3D showroom supplies its own visuals.
 *
 * @param {{ product: import('../data/catalog.js').Product, index: number, showroom?:boolean }} props
 */
export default function ProductCard({ product, index, showroom = false }) {
  const tagline = productIntro(product);
  const isPrivate = product.status === 'private';
  const isComingSoon = product.status === 'coming-soon';
  const isLive = product.status === 'live';

  if (!showroom) {
    const source = product.showcaseImage || product.image;
    return (
      <article data-product-card={product.slug} className="collection-piece">
        <NavLink to={`/products/${product.slug}`} viewTransition className="piece-link"
          aria-label={`Open the showcase for ${product.name}`}>
          <div className="piece-copy">
            <p className="mono"><span>{String(index+1).padStart(2,'0')}</span> / {product.category}</p>
            <h2>{product.name}</h2>
            <p>{tagline}</p>
            <span className="piece-open mono">Open the showcase <ArrowUpRight size={18} aria-hidden="true" /></span>
          </div>
          <div data-card-media>
            <img data-product-still={product.slug} src={source} alt="" loading={index===0?'eager':'lazy'} />
          </div>
        </NavLink>
        <div className="piece-status mono">
          <span>{isLive ? 'Live' : isPrivate ? 'Private' : 'Coming soon'}</span>
          {product.url && <a href={product.url} target="_blank" rel="noopener noreferrer">
            Live site <ExternalLink size={13} aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span>
          </a>}
        </div>
      </article>
    );
  }
  return (
    <Reveal delay={index * 0.08} instant={showroom || index < 2}>
      <article data-product-card={product.slug} className={`group flex h-full flex-col overflow-hidden ${PANEL_HOVER}`}>
        <div className="mono flex items-center justify-between border-b border-white/10 px-5 py-2.5 text-[11px] tracking-widest text-white/55">
          <span>{product.slug}/</span>
          {isLive && (
            <span className="inline-flex items-center gap-2 uppercase text-ember">
              <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-ember" /> Live
            </span>
          )}
          {isComingSoon && <span className="uppercase text-white/50">Coming soon</span>}
          {isPrivate && (
            <span className="inline-flex items-center gap-1 uppercase text-ember">
              <Lock size={11} aria-hidden="true" /> Private
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-7">
          <p className="mono text-[10px] uppercase tracking-[0.25em] text-ember">{product.category}</p>
          <h2 className={`${DISPLAY} mt-3 text-3xl sm:text-4xl`}>{product.name}</h2>
          <p className="mt-3 text-white/65">{tagline}</p>
          <div className="mt-auto flex flex-wrap items-center gap-5 pt-6">
            <Link
              to={`/products/${product.slug}`}
              viewTransition
              className="mono inline-flex items-center gap-2 text-xs uppercase tracking-widest text-white hover:text-ember"
            >
              Open the showcase <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            {product.url && (
              <a
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mono inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-white/50 hover:text-ember"
              >
                Live site <ExternalLink size={11} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </article>
    </Reveal>
  );
}
