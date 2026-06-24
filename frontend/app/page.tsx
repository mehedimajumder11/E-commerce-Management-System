"use client";

import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#ecfeff,#f8fafc_46%,#eef2ff)] px-6 py-16">
      <section className="max-w-7xl mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
        <div>
          <p className="inline-flex bg-white/80 border border-teal-100 text-teal-700 px-4 py-2 rounded-full font-bold shadow-sm">
            Multi-role commerce platform
          </p>

          <h1 className="text-6xl lg:text-7xl font-black text-gray-900 mt-8 leading-tight">
            ShopSphere
          </h1>

          <p className="text-2xl text-gray-600 mt-6 leading-10 max-w-2xl">
            Browse products, manage inventory, process orders, and support
            delivery operations from one clean e-commerce system.
          </p>

          <div className="flex flex-wrap gap-4 mt-10">
            <Link
              href="/products"
              className="bg-teal-700 hover:bg-teal-800 text-white text-xl font-bold px-8 py-4 rounded-xl shadow-xl"
            >
              Shop Products
            </Link>

            <Link
              href="/register"
              className="bg-white text-gray-900 border border-gray-200 text-xl font-bold px-8 py-4 rounded-xl shadow-lg"
            >
              Create Account
            </Link>
          </div>
        </div>

        <div className="bg-white/85 border border-white rounded-2xl shadow-2xl p-8">
          <div className="grid grid-cols-2 gap-4">
            {[
              ["Customer", "Browse, cart, checkout"],
              ["Manager", "Products, stock, orders"],
              ["Rider", "Delivery workflow"],
              ["Admin", "Platform overview"],
            ].map(([title, text]) => (
              <div
                key={title}
                className="bg-gray-50 border border-gray-100 rounded-xl p-5"
              >
                <h2 className="text-2xl font-black text-teal-700">{title}</h2>
                <p className="text-gray-600 mt-2">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
