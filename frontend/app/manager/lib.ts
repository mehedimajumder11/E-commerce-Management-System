"use client";

import { getStoredUser, isManagerUser } from "../lib/auth";

interface RouterLike {
  push: (path: string) => void;
}

export function requireManager(router: RouterLike) {
  const user = getStoredUser();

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
