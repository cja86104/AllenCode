// @ts-check
import { afterEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { WORLD_STORAGE_KEY, setWorldMode, useWorldMode, worldModeFrom, worldPageFrom } from '../src/world/worldSwitch.js';

afterEach(() => window.sessionStorage.clear());

describe('the world switch (Studio by default, World opt-in)', () => {
  it('is off until the page has hydrated, whatever the address says', () => {
    expect(worldModeFrom({ hydrated: false, flag: '1', stored: '1' })).toBe(false);
    expect(worldModeFrom({ hydrated: false, flag: null, stored: null })).toBe(false);
  });

  it('is off by default and turns the world on only after an explicit opt-in', () => {
    expect(worldModeFrom({ hydrated: true, flag: null, stored: null })).toBe(false);
    expect(worldModeFrom({ hydrated: true, flag: null, stored: 'invalid' })).toBe(false);
    expect(worldModeFrom({ hydrated: true, flag: 'invalid', stored: null })).toBe(false);
    expect(worldModeFrom({ hydrated: true, flag: null, stored: '1' })).toBe(true);
    expect(worldModeFrom({ hydrated: true, flag: '0', stored: '1' })).toBe(false);
    expect(worldModeFrom({ hydrated: true, flag: null, stored: '0' })).toBe(false);
    expect(worldModeFrom({ hydrated: true, flag: '1', stored: '0' })).toBe(true);
  });

  it('remembers ?world=0 and ?world=1 for the visit', () => {
    const at = (/** @type {string} */ path) => renderHook(() => useWorldMode(), { wrapper: ({ children }) => <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter> });
    at('/?world=0');
    expect(window.sessionStorage.getItem(WORLD_STORAGE_KEY)).toBe('0');
    expect(at('/about').result.current).toBe(false);
    at('/?world=1');
    expect(window.sessionStorage.getItem(WORLD_STORAGE_KEY)).toBe('1');
    expect(at('/about').result.current).toBe(true);
  });

  it('the Studio / World toggle turns it on and off at once, for the visit', () => {
    const { result } = renderHook(() => useWorldMode(), { wrapper: ({ children }) => <MemoryRouter initialEntries={['/about']}>{children}</MemoryRouter> });
    expect(result.current).toBe(false);
    act(() => setWorldMode(true));
    expect(result.current).toBe(true);
    expect(window.sessionStorage.getItem(WORLD_STORAGE_KEY)).toBe('1');
    act(() => setWorldMode(false));
    expect(result.current).toBe(false);
    expect(window.sessionStorage.getItem(WORLD_STORAGE_KEY)).toBe('0');
  });
});

describe('which pages the world draws (Code World W5a)', () => {
  it('the home page’s journey, and a stretch on every inner page that has one; nothing when off', () => {
    expect(worldPageFrom({ on: true, pathname: '/' })).toBe('home');
    expect(worldPageFrom({ on: true, pathname: '/services/' })).toBe('engineering');
    expect(worldPageFrom({ on: false, pathname: '/services' })).toBeNull();
    for (const path of ['/products','/products/']) {
      expect(worldPageFrom({ on:true, pathname:path })).toBe('showroom');
      expect(worldPageFrom({ on:false, pathname:path })).toBeNull();
    }
    expect(worldPageFrom({on:true,pathname:'/templates/'})).toBe('studio');
    expect(worldPageFrom({on:false,pathname:'/templates'})).toBeNull();
    expect(worldPageFrom({on:true,pathname:'/about/'})).toBe('workbench');
    expect(worldPageFrom({on:false,pathname:'/about'})).toBeNull();
    expect(worldPageFrom({on:true,pathname:'/contact/'})).toBe('signal');
    expect(worldPageFrom({on:false,pathname:'/contact'})).toBeNull();
    for (const path of ['/products/underfire-ai', '/products/crew-advisors']) {
      expect(worldPageFrom({ on: true, pathname: path }), path).toBe('stretch');
      expect(worldPageFrom({ on: false, pathname: path }), path).toBeNull();
    }
    expect(worldPageFrom({ on: false, pathname: '/' })).toBeNull();
  });

  it('a stretch on checkout success and any unknown page too (W7); none for an unknown product, which goes on to Products', () => {
    for (const path of ['/checkout-success', '/nope', '/products/underfire-ai/more', '/lab/world']) {
      expect(worldPageFrom({ on: true, pathname: path }), path).toBe('stretch');
    }
    expect(worldPageFrom({ on: true, pathname: '/products/nope' })).toBeNull();
  });
});
