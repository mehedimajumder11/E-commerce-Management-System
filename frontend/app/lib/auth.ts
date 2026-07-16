import { api } from "./api";
import type { User } from "../types";

let currentUser: User | null | undefined;
let pendingRequest: Promise<User | null> | null = null;

export async function getCurrentUser(force = false): Promise<User | null> {
  if (!force && currentUser !== undefined) return currentUser;
  if (!force && pendingRequest) return pendingRequest;

  pendingRequest = api
    .get<User>("/auth/me")
    .then((response) => {
      currentUser = response.data;
      return currentUser;
    })
    .catch(() => {
      currentUser = null;
      return null;
    })
    .finally(() => {
      pendingRequest = null;
    });

  return pendingRequest;
}

export function setCurrentUser(user: User | null) {
  currentUser = user;
  if (typeof window !== "undefined") window.dispatchEvent(new Event("auth-changed"));
}

export function isManagerUser(user: User | null) {
  return user?.role === "manager" || user?.role === "admin";
}

export function homePathForRole(role: User["role"]) {
  if (role === "manager") return "/manager/dashboard";
  if (role === "admin") return "/admin/dashboard";
  if (role === "rider") return "/rider/dashboard";
  return "/products";
}
