import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:3000/api/v1').replace(/\/+$/, '');
export const api = axios.create({ baseURL, timeout: 30000 });

// React StrictMode mounts effects twice in development. Share only simultaneous,
// read-only requests; the entry is removed on both success and failure.
const pendingGets = new Map<string, Promise<unknown>>();

export function get<T>(path: string): Promise<T> {
  const existing = pendingGets.get(path);
  if (existing) return existing as Promise<T>;
  const request = api.get<{ data: T }>(path).then(response => response.data.data);
  pendingGets.set(path, request);
  request.then(
    () => { if (pendingGets.get(path) === request) pendingGets.delete(path); },
    () => { if (pendingGets.get(path) === request) pendingGets.delete(path); },
  );
  return request;
}

export async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await api.post<{ data: T }>(path, body);
  return response.data.data;
}

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') return 'Request timed out. Please retry.';
    if (!error.response) return 'Cannot reach the local backend. Check that it is running on port 3000 and retry.';
    const message = error.response.data?.message;
    return Array.isArray(message) ? message.join(', ') : typeof message === 'string' ? message : 'The operation failed.';
  }
  return error instanceof Error ? error.message : 'Unexpected error';
}

export async function upload(path: string, file: File, keyName: string, key: string): Promise<{ blob: Blob; filename: string; checksum: string }> {
  const form = new FormData();
  form.append('file', file);
  form.append(keyName, key);
  try {
    const response = await api.post<Blob>(path, form, { responseType: 'blob', timeout: 60000 });
    const disposition = response.headers['content-disposition'] || '';
    return {
      blob: response.data,
      filename: /filename="?([^";]+)"?/.exec(disposition)?.[1] || 'download',
      checksum: response.headers['x-file-sha256'] || '',
    };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
      try {
        const payload = JSON.parse(await error.response.data.text());
        const message = payload.message;
        if (typeof message === 'string') throw new Error(message);
        if (Array.isArray(message)) throw new Error(message.join(', '));
      } catch (parsed) {
        if (parsed instanceof Error && parsed.name !== 'SyntaxError') throw parsed;
      }
    }
    throw error;
  }
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
