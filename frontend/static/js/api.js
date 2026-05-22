// ═══════════════════════════════════════════════════════════════
// api.js — fetch helper
// ═══════════════════════════════════════════════════════════════

class ApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

async function apiFetch(path, opts = {}) {
  let res;
  try {
    res = await fetch(API + path, opts);
  } catch (err) {
    throw new ApiError('API server is not reachable. Start the backend and refresh the app.');
  }

  const contentType = res.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const message = typeof payload === 'object' && payload
      ? payload.detail || payload.message || 'Request failed.'
      : payload || 'Request failed.';
    throw new ApiError(message, res.status, payload);
  }
  return payload;
}
