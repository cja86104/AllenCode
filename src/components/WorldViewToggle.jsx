// @ts-check
import { useSearchParams } from 'react-router-dom';
import { setWorldMode, useWorldCapable, useWorldMode } from '../world/worldSwitch.js';

/**
 * "Studio / World": turns the Code World on and off at once for the visit. Offered only where the
 * world can run, so a reduced-motion or
 * no-WebGL visitor, who has the plain site anyway, sees nothing. A `?world=` in the address gives way
 * to it.
 * @param {{ className?: string }} props
 */
export default function WorldViewToggle({ className = '' }) {
  const capable = useWorldCapable();
  const pressed = useWorldMode();
  const [searchParams, setSearchParams] = useSearchParams();
  if (!capable) return null;
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label="Studio / World"
      title={pressed ? 'Switch to Studio' : 'Switch to World'}
      onClick={() => {
        if (searchParams.has('world')) {
          setSearchParams(
            (params) => {
              params.delete('world');
              return params;
            },
            { replace: true },
          );
        }
        setWorldMode(!pressed);
      }}
      className={`mono inline-flex w-fit items-center gap-2 text-xs uppercase tracking-widest text-white/60 transition-colors hover:text-ember ${className}`}
    >
      <span className={pressed ? '' : 'text-ember'}>Studio</span>
      <span aria-hidden="true">/</span>
      <span className={pressed ? 'text-ember' : ''}>World</span>
    </button>
  );
}
