"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../lib/api";
import { getCurrentUser } from "../lib/auth";
import type { CartItem } from "../types";

export default function CartPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    const user = await getCurrentUser();

    if (!user) {
      router.push("/login");
      setLoading(false);
      return;
    }

    try {
      const response = await api.get<CartItem[]>(`/customer/cart/${user.id}`);
      setCartItems(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchCart();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchCart]);

  const updateQuantity = async (item: CartItem, quantity: number) => {
    if (quantity < 1 || quantity > item.product.stock) {
      return;
    }

    try {
      await api.patch(`/customer/cart/${item.id}`, { quantity });
      await fetchCart();
    } catch (error) {
      alert(getApiMessage(error, "Failed to update cart"));
    }
  };

  const removeItem = async (cartId: number) => {
    try {
      await api.delete(`/customer/cart/${cartId}`);
      await fetchCart();
    } catch (error) {
      alert(getApiMessage(error, "Failed to remove cart item"));
    }
  };

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-3xl font-bold text-teal-700">Loading Cart...</h1>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-3xl font-bold text-gray-500">
          Your Cart Is Empty
        </h1>
      </div>
    );
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-teal-700 mb-8">
          Shopping Cart
        </h1>

        <div className="grid gap-6">
          {cartItems.map((item) => {
            const imageUrl = item.product.image
              ? `${apiUrl}/uploads/${item.product.image}`
              : "/file.svg";

            return (
              <div
                key={item.id}
                className="bg-white rounded-xl shadow-md p-6 flex gap-6 items-center"
              >
                <Image
                  src={imageUrl}
                  alt={item.product.name}
                  width={144}
                  height={144}
                  className="w-36 h-36 object-cover rounded-lg"
                />

                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-teal-700">
                    {item.product.name}
                  </h2>

                  <p className="text-gray-600 mt-2">
                    {item.product.description}
                  </p>

                  <p className="text-xl font-bold mt-4">
                    ${item.product.price}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    onClick={() => updateQuantity(item, item.quantity - 1)}
                    className="bg-gray-200 px-4 py-2 rounded-lg text-xl font-bold cursor-pointer"
                  >
                    -
                  </button>

                  <span className="text-2xl font-bold">{item.quantity}</span>

                  <button
                    onClick={() => updateQuantity(item, item.quantity + 1)}
                    className="bg-gray-200 px-4 py-2 rounded-lg text-xl font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <div className="text-right">
                  <p className="text-xl font-bold mb-4">
                    ${item.product.price * item.quantity}
                  </p>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-xl shadow-md p-8 mt-8 flex justify-between items-center">
          <h2 className="text-3xl font-bold">Total:</h2>

          <h2 className="text-4xl font-bold text-teal-700">${totalPrice}</h2>
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            href="/checkout"
            className="bg-teal-700 text-white px-8 py-4 rounded-lg text-xl font-bold hover:bg-teal-800 transition cursor-pointer"
          >
            Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
