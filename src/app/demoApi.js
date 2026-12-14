async function request(path, { method = 'GET', body, signal } = {}) {
  const response = await fetch(`/api/${path}`, {
    method,
    signal,
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.message ?? 'Demo request failed.'), { status: response.status });
  return data;
}

export const demoApi = {
  session: signal => request('session', { signal }),
  login: credentials => request('session', { method: 'POST', body: credentials }),
  logout: () => request('session', { method: 'DELETE' }),
  updateWorkspace: (action, signal) => request('workspace', { method: 'POST', body: action, signal }),
  publishMaterial: material => request('catalog', { method: 'POST', body: material }),
};
