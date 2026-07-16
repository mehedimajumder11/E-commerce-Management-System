"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../app/lib/api";
import { getCurrentUser, setCurrentUser } from "../app/lib/auth";

export default function Navbar() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showManagerLinks, setShowManagerLinks] = useState(false);
  const [showAdminLinks, setShowAdminLinks] = useState(false);

  useEffect(() => {
    const syncAuthState = async () => {
      const user = await getCurrentUser();

      setIsLoggedIn(Boolean(user));
      setShowManagerLinks(user?.role === "manager" || user?.role === "admin");
      setShowAdminLinks(user?.role === "admin");
      setIsMounted(true);
    };

    void syncAuthState();
    const handleAuthChange = () => void syncAuthState();
    window.addEventListener("auth-changed", handleAuthChange);

    return () => {
      window.removeEventListener("auth-changed", handleAuthChange);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setCurrentUser(null);
      router.push("/login");
    }
  };

  if (!isMounted) {
    return null;
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur border-b border-white shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link href="/" className="text-4xl font-black text-teal-700">
          ShopSphere
        </Link>

        <div className="flex items-center gap-6 text-lg font-bold text-gray-700">
          <Link href="/" className="hover:text-teal-700">
            Home
          </Link>
          <Link href="/products" className="hover:text-teal-700">
            Products
          </Link>
          <Link href="/cart" className="hover:text-teal-700">
            Cart
          </Link>
          <Link href="/orders" className="hover:text-teal-700">
            Orders
          </Link>
          <Link href="/profile" className="hover:text-teal-700">
            Profile
          </Link>

          {showManagerLinks && (
            <Link
              href="/manager/dashboard"
              className="bg-teal-50 text-teal-700 px-4 py-2 rounded-xl"
            >
              Manager
            </Link>
          )}
          {showAdminLinks && (
            <Link href="/admin/dashboard" className="bg-gray-900 text-white px-4 py-2 rounded-xl">
              Admin
            </Link>
          )}

          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-5 py-2 rounded-xl hover:bg-red-600 cursor-pointer shadow-md"
            >
              Logout
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="hover:text-teal-700">
                Login
              </Link>
              <Link
                href="/register"
                className="bg-teal-700 text-white px-5 py-2 rounded-xl shadow-md hover:bg-teal-800"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
