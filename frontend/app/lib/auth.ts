import type { User } from "../types";

export function getStoredUser(): User | null {
  if (typeof window === "undefined") {
    return null;
  }

  const value = localStorage.getItem("user");

  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as User;
  } catch {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    return null;
  }
}

export function saveAuth(user: User, token?: string) {
  localStorage.setItem("user", JSON.stringify(user));

  if (token) {
    localStorage.setItem("token", token);
  }

  window.dispatchEvent(new Event("auth-changed"));
}

export function clearAuth() {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
  window.dispatchEvent(new Event("auth-changed"));
}

export function isManagerUser(user: User | null) {
  return user?.role === "manager" || user?.role === "admin";
}

export function homePathForRole(role: User["role"]) {
  if (role === "manager") {
    return "/manager/dashboard";
  }

  if (role === "admin") {
    return "/admin/dashboard";
  }

  if (role === "rider") {
    return "/rider/dashboard";
  }

  return "/products";
}
