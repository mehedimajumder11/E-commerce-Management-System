"use client";

import { getCurrentUser } from "../lib/auth";

interface RouterLike { push: (path: string) => void }

export async function requireAdmin(router: RouterLike) {
  const user = await getCurrentUser();
  if (!user) { router.push("/login"); return null; }
  if (user.role !== "admin") { router.push("/"); return null; }
  return user;
}
