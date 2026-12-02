import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { StrictMode } from 'react';
import { store } from '../store/store';
import { get } from '../services/api';
import Dashboard from '../pages/Dashboard/Dashboard';
import Home from '../pages/Home/Home';

vi.mock('../services/api', () => ({ get: vi.fn(), errorMessage: (error: unknown) => error instanceof Error ? error.message : 'Failed' }));
afterEach(() => cleanup());
beforeEach(() => vi.mocked(get).mockReset());

function dashboard() {
  return render(<StrictMode><Provider store={store}><MemoryRouter><Dashboard /></MemoryRouter></Provider></StrictMode>);
}

describe('dashboard connectivity', () => {
  it('shows Online and curves from successful backend responses', async () => {
    vi.mocked(get).mockImplementation(path => Promise.resolve(path === '/health' ? { status: 'ok' } : [{ name: 'P-256' }]));
    dashboard();
    await waitFor(() => expect(screen.getByText('Online')).toBeInTheDocument());
    expect(screen.getByText('P-256')).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith('/health');
    expect(get).toHaveBeenCalledWith('/keys/curves');
  });

  it('shows failures and recovers on retry', async () => {
    let healthy = false;
    vi.mocked(get).mockImplementation(path => path === '/health' && !healthy ? Promise.reject(new Error('Backend unavailable')) : Promise.resolve(path === '/health' ? { status: 'ok' } : [{ name: 'P-256' }]));
    dashboard();
    await waitFor(() => expect(screen.getByText('Offline')).toBeInTheDocument());
    expect(screen.getByText('Backend unavailable')).toBeInTheDocument();
    healthy = true;
    fireEvent.click(screen.getByRole('button', { name: 'Retry connection' }));
    await waitFor(() => expect(screen.getByText('Online')).toBeInTheDocument());
  });
});

it('gives every animated SVG circle a finite nonnegative radius', () => {
  const { container } = render(<MemoryRouter><Home /></MemoryRouter>);
  const circles = [...container.querySelectorAll('circle')];
  expect(circles.length).toBeGreaterThan(0);
  for (const circle of circles) {
    const radius = Number(circle.getAttribute('r'));
    expect(Number.isFinite(radius) && radius >= 0).toBe(true);
  }
});
