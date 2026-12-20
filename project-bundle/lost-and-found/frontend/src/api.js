const API_BASE_URL = 'https://lost-and-found-backend-gray.vercel.app';

export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const stored = token ?? localStorage.getItem('lf_token');
  if (stored) headers.Authorization = `Bearer ${stored}`;

  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const targetPath =
    cleanPath.startsWith('/api/') || cleanPath === '/api'
      ? cleanPath
      : `/api${cleanPath}`;

  const res = await fetch(`${API_BASE_URL}${targetPath}`, {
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
