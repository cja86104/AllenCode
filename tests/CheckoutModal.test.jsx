// @ts-check
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CheckoutModal from '../src/components/CheckoutModal.jsx';

const item = { templateId: 'ignite', title: 'Ignite — SaaS Landing', description: 'A launch page.', price: 89 };

describe('CheckoutModal', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends only the template id and the buyer, never a price, title or mode', async () => {
    const fetchMock = vi.fn(async () => ({ ok: false, json: async () => ({ error: 'That template is not available to buy.' }) }));
    vi.stubGlobal('fetch', fetchMock);

    render(<CheckoutModal item={item} onClose={() => {}} />);
    fireEvent.change(screen.getByPlaceholderText('Full name'), { target: { value: 'Ada Lovelace' } });
    fireEvent.change(screen.getByPlaceholderText('Email address'), { target: { value: 'ada@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /pay with stripe/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = /** @type {any[][]} */ (fetchMock.mock.calls)[0];
    expect(url).toBe('/api/create-checkout-session');
    expect(JSON.parse(init.body)).toEqual({
      templateId: 'ignite',
      customerName: 'Ada Lovelace',
      customerEmail: 'ada@example.com',
    });
    expect(await screen.findByText('That template is not available to buy.')).toBeInTheDocument();
  });

  it('shows the template price as the total due', () => {
    render(<CheckoutModal item={item} onClose={() => {}} />);
    expect(screen.getByText('Total due today')).toBeInTheDocument();
    expect(screen.getByText('$89')).toBeInTheDocument();
    expect(screen.queryByText(/deposit/i)).toBeNull();
  });
});
