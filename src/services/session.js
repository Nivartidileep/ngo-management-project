export const SESSION_STORAGE_KEY = "ngo_session_v1";

const DEFAULT_ADMIN_EMAIL = "admin@hopebridge.org";
const DEFAULT_ADMIN_PASSWORD = "admin123";

const listeners = new Set();

function notifyListeners(session) {
  listeners.forEach((cb) => {
    try {
      cb(session);
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function getSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.email) {
      return null;
    }
    if (parsed.expiresAt && Date.now() > Number(parsed.expiresAt)) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setSession(sessionData) {
  if (typeof window === "undefined") return null;
  const normalized = sessionData
    ? {
        token:
          sessionData.token ||
          `hb_token_${btoa(String(sessionData.email)).slice(0, 18)}_${Date.now()}`,
        name: sessionData.name || "HopeBridge Admin",
        email: String(sessionData.email).trim().toLowerCase(),
        role: sessionData.role || "admin",
        loggedInAt: sessionData.loggedInAt || new Date().toISOString(),
        expiresAt:
          sessionData.expiresAt || Date.now() + 24 * 60 * 60 * 1000, // 24 hours
      }
    : null;

  try {
    if (normalized) {
      window.localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(normalized)
      );
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }

  notifyListeners(normalized);
  return normalized;
}

export function loginUser({ email, password }) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanPassword = String(password || "");

  if (!cleanEmail || !cleanPassword) {
    return {
      ok: false,
      error: "Please enter both email address and password.",
    };
  }

  const isDefaultAdmin =
    cleanEmail === DEFAULT_ADMIN_EMAIL && cleanPassword === DEFAULT_ADMIN_PASSWORD;

  // Allow default admin credentials or any non-empty email/password for demo testing
  if (!isDefaultAdmin && cleanPassword.length < 4) {
    return {
      ok: false,
      error:
        "Invalid credentials. Use admin@hopebridge.org / admin123 or a password of at least 4 characters.",
    };
  }

  const session = setSession({
    name: isDefaultAdmin ? "HopeBridge Coordinator" : cleanEmail.split("@")[0],
    email: cleanEmail,
    role: "admin",
  });

  return { ok: true, session };
}

export function logoutUser() {
  setSession(null);
}

export function isAuthenticated() {
  return Boolean(getSession()?.token);
}

export function isAdmin() {
  const session = getSession();
  return Boolean(session && session.role === "admin");
}

export function subscribeToSession(callback) {
  if (typeof callback !== "function") return () => {};
  listeners.add(callback);

  const handleStorage = (event) => {
    if (event.key === SESSION_STORAGE_KEY) {
      callback(getSession());
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

export const DEMO_CREDENTIALS = {
  email: DEFAULT_ADMIN_EMAIL,
  password: DEFAULT_ADMIN_PASSWORD,
};