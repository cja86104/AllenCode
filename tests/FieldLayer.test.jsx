// @ts-check
import { afterEach, describe, expect, it } from 'vitest';
import { act, render } from '@testing-library/react';
import FieldLayer from '../src/field/FieldLayer.jsx';
import { fieldBus } from '../src/field/fieldBus.js';

/** @param {HTMLElement} container */
const texture = (container) => /** @type {HTMLElement | null} */ (container.querySelector('[data-field="css"]'));

afterEach(() => {
  act(() => fieldBus.set({ mode: 'pending' }));
});

describe('FieldLayer: one texture from the first paint to the renderer (Task 9.3b)', () => {
  it('paints the Studio relief on first render without ambient code', () => {
    const { container } = render(<FieldLayer />);
    expect(texture(container)?.querySelector('.studio-metal')).toBeInTheDocument();
    expect(texture(container)?.querySelector('[data-code]')).toBeNull();
  });

  it('keeps the decorative surface out of the reading order', () => {
    const { container } = render(<FieldLayer />);
    expect(texture(container)).toHaveAttribute('aria-hidden','true');
    expect(texture(container)?.textContent).toBe('');
  });

  it('keeps the same texture element while the renderer draws (shown) and after it falls back (shown)', () => {
    const { container } = render(<FieldLayer />);
    const first = texture(container);
    expect(first).not.toBeNull();
    expect(first?.style.visibility).not.toBe('hidden');

    act(() => fieldBus.set({ mode: 'webgl' }));
    expect(texture(container)).toBe(first);
    expect(first?.style.visibility).not.toBe('hidden');

    act(() => fieldBus.set({ mode: 'static' }));
    expect(texture(container)).toBe(first);
    expect(first?.style.visibility).not.toBe('hidden');
  });
});
