const SESSION_KEY = "ngoUser";

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export function loginUser(email, password) {
  if (email.trim().toLowerCase() === "admin@hopebridge.org" && password === "admin123") {
    const user = { name: "Admin", email: "admin@hopebridge.org", role: "admin" };
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  }
  return null;
}

export function registerUser(name, email) {
  const user = { name: name.trim(), email: email.trim().toLowerCase(), role: "member" };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}
