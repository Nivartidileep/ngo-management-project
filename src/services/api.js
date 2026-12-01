import axios from "axios";
import { getSession, logoutUser } from "./session.js";

const DEFAULT_RENDER_URL = "https://ngobackend-vy95.onrender.com";

const RAW_BASE_URL = import.meta.env.VITE_API_URL || DEFAULT_RENDER_URL;

// Strip trailing slashes so "/programs" always resolves cleanly
export const BASE_URL = String(RAW_BASE_URL || DEFAULT_RENDER_URL)
  .trim()
  .replace(/\/+$/, "");

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 20000, // 20s timeout accommodates Render cold starts
});

// Request interceptor: attach auth token & normalize outbound JSON payloads
api.interceptors.request.use(
  (config) => {
    const session = getSession();
    if (session?.token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${session.token}`;
    }

    // Attach a lightweight client request trace ID for debugging
    config.headers = config.headers || {};
    config.headers["X-Client-Request-Id"] = `ngo-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    // Ensure leading/trailing slashes on relative endpoints don't double up
    if (typeof config.url === "string" && !/^https?:\/\//i.test(config.url)) {
      config.url = `/${config.url.replace(/^\/+/, "")}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: retry transient Render cold-start errors & normalize messages
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config || {};
    const status = error.response?.status;
    const method = String(config.method || "get").toLowerCase();
    const isIdempotentRead = ["get", "head"].includes(method);

    // Retry GET/HEAD requests up to 2 times on timeout or 502/503/504 gateway wake-up errors
    const isTransient =
      error.code === "ECONNABORTED" ||
      !error.response ||
      [502, 503, 504].includes(status);

    config.__retryCount = config.__retryCount || 0;
    if (isIdempotentRead && isTransient && config.__retryCount < 2) {
      config.__retryCount += 1;
      const delayMs = config.__retryCount * 1500;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return api(config);
    }

    // Clear local session if backend explicitly rejects an expired/invalid token
    if (status === 401 && getSession()) {
      logoutUser();
    }

    // Attach a readable error message for UI components
    error.friendlyMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      (error.code === "ECONNABORTED"
        ? "Server is waking up or took too long to respond. Please try again."
        : !error.response
        ? "Unable to reach the NGO server. Check your internet connection or backend status."
        : status === 403
        ? "You do not have permission to perform this action."
        : status === 404
        ? "Requested resource was not found on the server."
        : `Request failed with status ${status}.`);

    return Promise.reject(error);
  }
);

/**
 * Check if the backend API is awake and reachable.
 */
export async function checkApiHealth(timeoutMs = 10000) {
  try {
    await api.get("/programs", { timeout: timeoutMs });
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns active API configuration info for debugging or status displays.
 */
export function getApiConfig() {
  return {
    baseURL: BASE_URL,
    isCustomEnv: Boolean(import.meta.env.VITE_API_URL),
    timeoutMs: api.defaults.timeout,
  };
}

// Resource-specific helpers built on top of the shared axios instance
export const programsApi = {
  list: async () => {
    const res = await api.get("/programs");
    return Array.isArray(res.data) ? res.data : [];
  },
  getById: async (id) => {
    const res = await api.get(`/programs/${id}`);
    return res.data;
  },
  create: async (payload) => {
    const res = await api.post("/programs", payload);
    return res.data;
  },
  update: async (id, payload) => {
    const res = await api.patch(`/programs/${id}`, payload);
    return res.data;
  },
  remove: async (id) => {
    const res = await api.delete(`/programs/${id}`);
    return res.data;
  },
};

export const eventsApi = {
  list: async () => {
    const res = await api.get("/events");
    return Array.isArray(res.data) ? res.data : [];
  },
  create: async (payload) => {
    const res = await api.post("/events", payload);
    return res.data;
  },
  update: async (id, payload) => {
    const res = await api.patch(`/events/${id}`, payload);
    return res.data;
  },
  remove: async (id) => {
    const res = await api.delete(`/events/${id}`);
    return res.data;
  },
};

export const donationsApi = {
  list: async () => {
    const res = await api.get("/donations");
    return Array.isArray(res.data) ? res.data : [];
  },
  create: async (payload) => {
    const res = await api.post("/donations", payload);
    return res.data;
  },
};

export default api;