import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, get } from '../services/api';

afterEach(() => vi.restoreAllMocks());

describe('shared API client', () => {
  it('uses one API prefix and shares simultaneous GET requests', async () => {
    expect(api.getUri({ url: '/health' })).toBe('http://127.0.0.1:3000/api/v1/health');
    let resolve!: (value: { data: { data: { status: string } } }) => void;
    const request = vi.spyOn(api, 'get').mockImplementation(() => new Promise(done => { resolve = done; }));
    const first = get<{ status: string }>('/health');
    const second = get<{ status: string }>('/health');
    expect(request).toHaveBeenCalledTimes(1);
    resolve({ data: { data: { status: 'ok' } } });
    await expect(first).resolves.toEqual({ status: 'ok' });
    await expect(second).resolves.toEqual({ status: 'ok' });
    await Promise.resolve();
    request.mockResolvedValue({ data: { data: { status: 'ok' } } });
    await get('/health');
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('retries after a failed GET', async () => {
    const request = vi.spyOn(api, 'get').mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ data: { data: { status: 'ok' } } });
    await expect(get('/health')).rejects.toThrow('offline');
    await expect(get('/health')).resolves.toEqual({ status: 'ok' });
    expect(request).toHaveBeenCalledTimes(2);
  });
});
