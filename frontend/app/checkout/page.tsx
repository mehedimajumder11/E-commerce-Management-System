"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../lib/api";
import { getStoredUser } from "../lib/auth";
import type { CartItem } from "../types";

export default function CheckoutPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [shippingAddress, setShippingAddress] = useState("");

  const fetchCart = useCallback(async () => {
    const user = getStoredUser();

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

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  const placeOrder = async () => {
    const user = getStoredUser();

    if (!user) {
      router.push("/login");
      return;
    }

    if (!shippingAddress.trim()) {
      alert("Please enter shipping address");
      return;
    }

    if (cartItems.length === 0) {
      alert("Cart is empty");
      return;
    }

    try {
      setPlacingOrder(true);

      await api.post(`/customer/order/${user.id}`, {
        shippingAddress,
      });

      alert("Order Placed Successfully");
      router.push("/orders");
    } catch (error) {
      console.log("ORDER ERROR:", error);
      alert(getApiMessage(error, "Failed To Place Order"));
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-3xl font-bold text-teal-700">
          Loading Checkout...
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-5xl font-bold text-teal-700 mb-10">Checkout</h1>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-10 text-center">
            <h2 className="text-4xl font-bold text-gray-500">
              Your Cart Is Empty
            </h2>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl shadow-md p-8 mb-8">
              <h2 className="text-3xl font-bold mb-8 text-teal-700">
                Order Summary
              </h2>

              <div className="space-y-6">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center border-b pb-6"
                  >
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800">
                        {item.product.name}
                      </h3>

                      <p className="text-gray-500 mt-2 text-lg">
                        Quantity: {item.quantity}
                      </p>

                      <p className="text-gray-500 text-lg">
                        Price: ${item.product.price}
                      </p>
                    </div>

                    <p className="text-2xl font-bold text-teal-700">
                      ${item.product.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex justify-between items-center">
                <h2 className="text-4xl font-bold">Total</h2>

                <h2 className="text-5xl font-bold text-teal-700">
                  ${totalPrice}
                </h2>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-8">
              <h2 className="text-3xl font-bold mb-6 text-teal-700">
                Shipping Address
              </h2>

              <textarea
                value={shippingAddress}
                onChange={(event) => setShippingAddress(event.target.value)}
                placeholder="Enter your shipping address"
                className="w-full border-2 border-gray-300 rounded-xl p-5 h-40 resize-none focus:outline-none focus:border-teal-700 text-lg"
              />

              <button
                onClick={placeOrder}
                disabled={placingOrder}
                className="mt-8 w-full bg-teal-700 text-white py-5 rounded-xl text-2xl font-bold hover:bg-teal-800 transition cursor-pointer disabled:bg-gray-400"
              >
                {placingOrder ? "Placing Order..." : "Place Order"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
