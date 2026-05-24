"use client";

import Link from "next/link";

export default function HomePage() {

  return (

    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center px-6">

      {/* TITLE */}

      <h1 className="text-7xl font-bold text-blue-600 mb-8 text-center">

        Welcome to ShopSphere

      </h1>

      {/* SUBTITLE */}

      <p className="text-3xl text-gray-700 mb-14 text-center">

        Your one-stop online shopping platform

      </p>

      {/* SHOP NOW BUTTON */}

      <Link
        href="/products"
        className="bg-green-600 hover:bg-green-700 text-white text-3xl font-semibold px-12 py-5 rounded-2xl shadow-lg transition"
      >

        Shop Now

      </Link>

    </div>
  );
}