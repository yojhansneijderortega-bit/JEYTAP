const BASE = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || 'No se pudo conectar con el inventario.');
  }
  return data;
}

export const listShoes = () => request('/shoes');

export const createShoe = (payload) =>
  request('/shoes', { method: 'POST', body: JSON.stringify(payload) });

export const updateShoe = (id, payload) =>
  request(`/shoes/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });

export const deleteShoe = (id) => request(`/shoes/${id}`, { method: 'DELETE' });
