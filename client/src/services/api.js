// Language: JavaScript. Frameworks/Libraries: Axios, REST API client.

import axios from "axios";

export const authStorageKeys = {
  token: "shoes_store_token",
  user: "shoes_store_user",
};

export const authChangedEvent = "shoes_store_auth_changed";

export function clearStoredAuth() {
  localStorage.removeItem(authStorageKeys.token);
  localStorage.removeItem(authStorageKeys.user);
  window.dispatchEvent(new Event(authChangedEvent));
}

export function storeAuth(token, user) {
  localStorage.setItem(authStorageKeys.token, token);
  localStorage.setItem(authStorageKeys.user, JSON.stringify(user));
  window.dispatchEvent(new Event(authChangedEvent));
}

const apiCandidates = Array.from(
  new Set([
    "http://localhost:5001/api",
    import.meta.env.VITE_API_URL,
    "http://localhost:5000/api",
    "http://localhost:5002/api",
  ].filter(Boolean))
);

export const api = axios.create({
  baseURL: apiCandidates[0],
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(authStorageKeys.token);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const isNetworkError = !error.response;
    const isWrongLocalApi = error.response?.status === 404;

    if (error.response?.status === 401 && !config?.url?.includes("/auth/login")) {
      clearStoredAuth();
    }

    if (!config || (!isNetworkError && !isWrongLocalApi) || config.__apiFallbackTried) {
      return Promise.reject(error);
    }

    config.__apiFallbackTried = true;

    for (const candidate of apiCandidates.slice(1)) {
      try {
        const fallbackConfig = {
          ...config,
          baseURL: candidate,
          __apiFallbackTried: true,
        };
        const response = await axios.request(fallbackConfig);
        api.defaults.baseURL = candidate;
        return response;
      } catch (_fallbackError) {
        // Try next local dev port.
      }
    }

    return Promise.reject(error);
  }
);
