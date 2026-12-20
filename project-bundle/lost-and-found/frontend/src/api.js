// Small wrapper around fetch. Adds the JWT and turns errors into thrown Errors
// with the backend's message, so pages can show it directly.
export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const stored = token ?? localStorage.getItem('lf_token');
  if (stored) headers.Authorization = `Bearer ${stored}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    const error = new Error(data.message || 'Something went wrong. Try again.');
    error.status = res.status;
    throw error;
  }
  return data;
}
