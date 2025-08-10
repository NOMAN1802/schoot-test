export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL || '';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export async function apiRequest<T>(
  path: string,
  options: { method?: HttpMethod; body?: unknown; token?: string } = {}
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const response = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    credentials: 'include',
  });

  const data = (await response.json().catch(() => ({}))) as any;
  if (!response.ok) {
    const message = data?.message || 'Request failed';
    throw new Error(message);
  }
  return (data?.data ?? data) as T;
}

