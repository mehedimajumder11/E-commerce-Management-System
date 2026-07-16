"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "../lib/api";
import { getCurrentUser } from "../lib/auth";
import type { Order } from "../types";

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    const user = await getCurrentUser();

    if (!user) {
      router.push("/login");
      setLoading(false);
      return;
    }

    try {
      const response = await api.get<Order[]>(`/customer/orders/${user.id}`);
      setOrders(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchOrders();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchOrders]);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-3xl font-bold text-teal-700">Loading Orders...</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-bold text-teal-700 mb-10">My Orders</h1>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-10 text-center">
            <h2 className="text-3xl font-bold text-gray-500">
              No Orders Found
            </h2>
          </div>
        ) : (
          <div className="space-y-8">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl shadow-md p-8 flex flex-col md:flex-row md:justify-between md:items-center"
              >
                <div>
                  <h2 className="text-4xl font-bold text-teal-700 mb-4">
                    Order #{order.id}
                  </h2>

                  <p className="text-xl mb-2">
                    Status:{" "}
                    <span className="font-bold text-green-600">
                      {order.status}
                    </span>
                  </p>

                  <p className="text-xl mb-4">
                    Total: <span className="font-bold">${order.totalPrice}</span>
                  </p>

                  <p className="mb-4 text-sm font-semibold text-gray-600">
                    Payment: {order.paymentStatus} - {order.paymentMethod.replaceAll("_", " ")}
                  </p>

                  <div className="space-y-1">
                    {order.items && order.items.length > 0 ? (
                      order.items.map((item) => (
                        <p key={item.id} className="text-gray-600">
                          {item.product?.name} x {item.quantity}
                        </p>
                      ))
                    ) : (
                      <p className="text-gray-400">No Products</p>
                    )}
                  </div>
                </div>

                <div className="mt-6 md:mt-0">
                  <Link href={`/orders/${order.id}`}>
                    <button className="bg-teal-700 text-white px-8 py-4 rounded-xl text-xl font-bold hover:bg-teal-800 transition cursor-pointer">
                      View Details
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
