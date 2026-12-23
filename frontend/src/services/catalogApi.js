import authService, { API_BASE_URL } from './authService';

export async function catalogRequest(path, { method = 'GET', body, signal, binary = false } = {}) {
  const token = authService.getToken();
  const multipart = body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}/v1${path}`, {
    method,
    signal,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined && !multipart ? { 'Content-Type': 'application/json' } : {}),
    },
    body: multipart || typeof body === 'string' ? body : JSON.stringify(body),
  });

  if (response.status === 401) throw new Error('Sign in to use the scholarship catalog.');
  if (response.status === 403) {
    throw new Error(path.startsWith('/admin/')
      ? 'An administrator account is required.'
      : 'A student account is required for this action.');
  }
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const fields = Object.entries(error?.fieldErrors || {}).map(([field, message]) => `${field}: ${message}`);
    throw new Error(fields.join(' · ') || error?.message || 'The catalog request failed. Try again.');
  }
  if (response.status === 204) return undefined;
  return binary ? response.blob() : response.json();
}
