"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../../lib/api";
import type { Product } from "../../types";
import { requireManager } from "../lib";

export default function ManagerProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    if (!(await requireManager(router))) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get<Product[]>("/manager/products");
      setProducts(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchProducts();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchProducts]);

  const deleteProduct = async (id: number) => {
    if (!confirm("Delete this product?")) {
      return;
    }

    try {
      await api.delete(`/manager/product/${id}`);
      await fetchProducts();
    } catch (error) {
      alert(getApiMessage(error, "Failed to delete product"));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-3xl font-bold text-teal-700">
          Loading Products...
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-5xl font-bold text-teal-700">
            Manage Products
          </h1>

          <div className="flex gap-3">
            <Link
              href="/manager/dashboard"
              className="bg-gray-800 text-white px-6 py-3 rounded-lg font-bold"
            >
              Dashboard
            </Link>
            <Link
              href="/manager/products/add"
              className="bg-teal-700 text-white px-6 py-3 rounded-lg font-bold"
            >
              Add Product
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Rating</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b">
                  <td className="p-4 font-bold text-teal-700">
                    {product.name}
                  </td>
                  <td className="p-4">${product.price}</td>
                  <td className="p-4">{product.stock}</td>
                  <td className="p-4 font-bold text-amber-700">
                    {product.averageRating
                      ? `Rating ${product.averageRating.toFixed(1)}/5 (${product.ratingCount ?? 0})`
                      : "No ratings"}
                  </td>
                  <td className="p-4">
                    <div className="flex gap-3">
                      <Link
                        href={`/manager/products/${product.id}`}
                        className="bg-gray-200 px-4 py-2 rounded-lg font-semibold"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => deleteProduct(product.id)}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {products.length === 0 && (
            <p className="p-8 text-center text-gray-500">No products found</p>
          )}
        </div>
      </div>
    </div>
  );
}
