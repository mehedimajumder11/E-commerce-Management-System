"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api, getApiMessage } from "../../lib/api";
import { getStoredUser } from "../../lib/auth";
import type { Product } from "../../types";

export default function ProductDetails() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const response = await api.get<Product>(`/customer/products/${id}`);
        setProduct(response.data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      void fetchProduct();
    }
  }, [id]);

  const handleAddToCart = async () => {
    const user = getStoredUser();

    if (!user) {
      alert("Please Login First");
      router.push("/login");
      return;
    }

    if (!product) {
      return;
    }

    if (quantity > product.stock) {
      alert("Selected quantity exceeds stock");
      return;
    }

    try {
      setAdding(true);

      await api.post(`/customer/cart/${user.id}`, {
        productId: product.id,
        quantity,
      });

      alert("Product Added To Cart Successfully");
    } catch (error) {
      console.log("FULL ERROR:", error);
      alert(getApiMessage(error, "Failed to add product to cart"));
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-3xl font-bold text-gray-600">
          Loading Product...
        </h1>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-4xl font-bold text-red-500">Product Not Found</h1>
      </div>
    );
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
  const imageUrl = product.image
    ? `${apiUrl}/uploads/${product.image}`
    : "/file.svg";

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-6">
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8 grid md:grid-cols-2 gap-10">
        <div className="w-full h-[400px]">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-[400px] object-cover rounded-lg"
          />
        </div>

        <div className="p-10 flex flex-col justify-center">
          <h1 className="text-5xl font-bold text-teal-700 mb-5">
            {product.name}
          </h1>

          <p className="text-gray-600 text-lg leading-8 mb-8">
            {product.description}
          </p>

          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            ${product.price}
          </h2>

          <div className="mb-8">
            {product.stock > 0 ? (
              <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
                In Stock : {product.stock}
              </span>
            ) : (
              <span className="bg-red-100 text-red-700 px-4 py-2 rounded-full text-sm font-semibold">
                Out Of Stock
              </span>
            )}
          </div>

          {product.stock > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                Select Quantity
              </h3>

              <div className="flex items-center gap-5">
                <button
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity === 1}
                  className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 text-2xl font-bold cursor-pointer disabled:opacity-50"
                >
                  -
                </button>

                <span className="text-2xl font-bold text-gray-800 w-10 text-center">
                  {quantity}
                </span>

                <button
                  onClick={() =>
                    setQuantity((value) => Math.min(product.stock, value + 1))
                  }
                  disabled={quantity === product.stock}
                  className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 text-2xl font-bold cursor-pointer disabled:opacity-50"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0 || adding}
            className="bg-teal-700 hover:bg-teal-800 text-white py-4 rounded-xl text-lg font-semibold transition cursor-pointer disabled:opacity-50"
          >
            {adding ? "Adding..." : "Add To Cart"}
          </button>

          <Link
            href="/products"
            className="mt-8 inline-block text-teal-700 font-semibold hover:underline"
          >
            {"<-"} Back To Products
          </Link>
        </div>
      </div>
    </div>
  );
}
