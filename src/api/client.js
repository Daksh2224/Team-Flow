const TOKEN_STORAGE_KEY = "teamflow_jwt_token";

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

let onUnauthorizedCallback = null;
export function registerUnauthorizedHandler(cb) {
  onUnauthorizedCallback = cb;
}

/**
 * Beginner-friendly fetch helper:
 * 1. Automatically attaches `Authorization: Bearer <token>` when signed in
 * 2. Sends/parses JSON payloads
 * 3. Triggers auto-logout if the server rejects an expired/invalid JWT (401)
 */
export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      path !== "/auth/login" &&
      path !== "/auth/register" &&
      onUnauthorizedCallback
    ) {
      onUnauthorizedCallback();
    }
    const message =
      data?.error ||
      (response.status >= 500
        ? "Backend API server is not responding on port 5000. Run 'npm run dev' or 'npm start' inside teamflow."
        : `Request failed (${response.status})`);
    throw new Error(message);
  }

  return data;
}
