"use client";

import { getCurrentUser, isManagerUser } from "../lib/auth";

interface RouterLike {
  push: (path: string) => void;
}

export async function requireManager(router: RouterLike) {
  const user = await getCurrentUser();

  if (!user) {
    router.push("/login");
    return null;
  }

  if (!isManagerUser(user)) {
    router.push("/");
    return null;
  }

  return user;
}
