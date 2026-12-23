import authService from './authService';

const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export async function catalogRequest(path, { method = 'GET', body, signal } = {}) {
  const token = authService.getToken();
  const response = await fetch(`${apiBase}/v1${path}`, {
    method,
    signal,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

  if (response.status === 401) throw new Error('Sign in to use the scholarship catalog.');
  if (response.status === 403) {
    throw new Error(path.startsWith('/admin/')
      ? 'An administrator account is required.'
      : 'Sign in with a student account to check your eligibility.');
  }
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const fields = Object.entries(error?.fieldErrors || {}).map(([field, message]) => `${field}: ${message}`);
    throw new Error(fields.join(' · ') || error?.message || 'The catalog request failed. Try again.');
  }
  return response.status === 204 ? undefined : response.json();
}
