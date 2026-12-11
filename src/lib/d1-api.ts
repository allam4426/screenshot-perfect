// Call only from browser effects or event handlers. Keep credentials off URLs.
export class D1ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'D1ApiError';
  }
}

export async function d1Api<T>(path: string, options: {
  method?: 'GET' | 'POST' | 'DELETE';
  token?: string;
  body?: unknown;
} = {}): Promise<T> {
  if (!path.startsWith('/api/') || path.includes('://')) throw new Error('Only same-origin API paths are allowed.');
  const headers = new Headers({ Accept: 'application/json' });
  if (options.token) headers.set('Authorization', `Bearer ${options.token}`);
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');
  const response = await fetch(path, {
    method: options.method ?? 'GET',
    headers,
    credentials: 'same-origin',
    cache: 'no-store',
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });
  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = result && typeof result === 'object' && 'error' in result && typeof result.error === 'string'
      ? result.error : 'The request could not be completed. Please try again.';
    throw new D1ApiError(message, response.status);
  }
  return result as T;
}