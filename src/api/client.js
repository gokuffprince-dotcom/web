const PROD_API_URL = 'https://shcoolweb.vercel.app/api';
const LOCAL_API_URL = 'http://localhost:5000/api';

function normalizeApiUrl(raw) {
  const trimmed = (raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

function isLocalUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(url || '');
}

const RAW_ENV_URL = normalizeApiUrl(import.meta.env.VITE_API_URL);
// Ignore a localhost VITE_API_URL in live hosted builds (e.g. from a committed .env)
const EXPLICIT_REMOTE_URL = RAW_ENV_URL && !isLocalUrl(RAW_ENV_URL) ? RAW_ENV_URL : '';
const LOCAL_CANDIDATE_URL = RAW_ENV_URL && isLocalUrl(RAW_ENV_URL) ? RAW_ENV_URL : LOCAL_API_URL;

function isLocalBrowserHost() {
  if (typeof window === 'undefined') return false;
  const host = window.location?.hostname || '';
  return host === 'localhost' || host === '127.0.0.1';
}

export const API_BASE_URL =
  EXPLICIT_REMOTE_URL || (isLocalBrowserHost() ? LOCAL_CANDIDATE_URL : PROD_API_URL);

let cachedBaseUrl = EXPLICIT_REMOTE_URL || (isLocalBrowserHost() ? null : PROD_API_URL);
let pendingResolve = null;

async function probeLocalHealth() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1000);
  try {
    const res = await fetch(`${LOCAL_CANDIDATE_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data && data.ok === true);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function resolveApiBaseUrl({ forceRefresh = false } = {}) {
  if (EXPLICIT_REMOTE_URL) return EXPLICIT_REMOTE_URL;
  if (!isLocalBrowserHost()) return PROD_API_URL;
  if (!forceRefresh && cachedBaseUrl) return cachedBaseUrl;
  if (!forceRefresh && pendingResolve) return pendingResolve;

  pendingResolve = probeLocalHealth()
    .then((localUp) => {
      cachedBaseUrl = localUp ? LOCAL_CANDIDATE_URL : PROD_API_URL;
      return cachedBaseUrl;
    })
    .finally(() => {
      pendingResolve = null;
    });

  return pendingResolve;
}

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const requestInit = {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  };

  let baseUrl = await resolveApiBaseUrl();
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, requestInit);
  } catch {
    if (!EXPLICIT_REMOTE_URL && baseUrl !== PROD_API_URL) {
      try {
        cachedBaseUrl = PROD_API_URL;
        baseUrl = PROD_API_URL;
        response = await fetch(`${baseUrl}${path}`, requestInit);
      } catch {
        throw new Error(
          `Cannot connect to backend server (${PROD_API_URL}). Check your internet or local server.`
        );
      }
    } else {
      throw new Error(
        `Cannot connect to backend server (${baseUrl}). Start the Node.js server or check your internet connection.`
      );
    }
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const err = new Error(data?.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}
