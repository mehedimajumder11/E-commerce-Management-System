"use client";

import Link from "next/link";

import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {

  const router = useRouter();

  const pathname = usePathname();

  // CHECK TOKEN EVERY RENDER

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null;

  const isLoggedIn = !!token;

  // LOGOUT

  const handleLogout = () => {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    alert("Logout Successful");

    router.push("/login");

    router.refresh();
  };

  return (

    <nav className="bg-teal-700 text-white shadow-md sticky top-0 z-50">

      <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">

        {/* LOGO */}

        <Link
          href="/"
          className="text-5xl font-bold hover:text-gray-200 transition"
        >

          ShopSphere

        </Link>

        {/* MENU */}

        <div className="flex items-center gap-10 text-2xl font-medium">

          <Link
            href="/"
            className="hover:text-gray-200 transition"
          >

            Home

          </Link>

          <Link
            href="/products"
            className="hover:text-gray-200 transition"
          >

            Products

          </Link>

          <Link
            href="/cart"
            className="hover:text-gray-200 transition"
          >

            Cart

          </Link>

          <Link
            href="/orders"
            className="hover:text-gray-200 transition"
          >

            Orders

          </Link>

          <Link
            href="/profile"
            className="hover:text-gray-200 transition"
          >

            Profile

          </Link>

          {/* AUTH */}

          {

            isLoggedIn ? (

              <button
                onClick={handleLogout}
                className="bg-red-500 px-5 py-2 rounded-lg hover:bg-red-600 transition cursor-pointer"
              >

                Logout

              </button>

            ) : (

              <div className="flex items-center gap-5">

                <Link
                  href="/login"
                  className="hover:text-gray-200 transition"
                >

                  Login

                </Link>

                <Link
                  href="/register"
                  className="bg-white text-teal-700 px-5 py-2 rounded-lg font-semibold hover:bg-gray-200 transition"
                >

                  Register

                </Link>

              </div>
            )
          }

        </div>

      </div>

    </nav>
  );
}