"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../../lib/api";
import type { Order, User } from "../../types";
import { requireManager } from "../lib";

const orderStatuses = [
  "Pending",
  "Processing",
  "Assigned",
  "Picked Up",
  "In Transit",
  "Shipped",
  "Delivered",
  "Failed",
  "Cancelled",
];

export default function ManagerOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [riders, setRiders] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);

  const fetchOrders = useCallback(async () => {
    if (!(await requireManager(router))) {
      setLoading(false);
      return;
    }

    try {
      const [ordersResponse, ridersResponse] = await Promise.all([
        api.get<Order[]>("/manager/orders"),
        api.get<User[]>("/manager/riders"),
      ]);
      setOrders(ordersResponse.data);
      setRiders(ridersResponse.data);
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

  const updateStatus = async (orderId: number, status: string) => {
    try {
      setUpdatingOrderId(orderId);
      await api.patch(`/manager/order/${orderId}`, { status });
      await fetchOrders();
    } catch (error) {
      alert(getApiMessage(error, "Failed to update order status"));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const assignRider = async (orderId: number, riderId: number) => {
    if (!riderId) return;
    try {
      setUpdatingOrderId(orderId);
      await api.patch(`/manager/order/${orderId}/rider`, { riderId });
      await fetchOrders();
    } catch (error) {
      alert(getApiMessage(error, "Failed to assign rider"));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-3xl font-bold text-teal-700">Loading Orders...</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-5xl font-bold text-teal-700">Manage Orders</h1>

          <Link
            href="/manager/dashboard"
            className="bg-gray-800 text-white px-6 py-3 rounded-lg font-bold"
          >
            Dashboard
          </Link>
        </div>

        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl shadow-md p-8">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                <div>
                  <h2 className="text-3xl font-bold text-teal-700">
                    Order #{order.id}
                  </h2>

                  <p className="mt-3 text-lg">
                    Customer:{" "}
                    <span className="font-bold">
                      {order.customer?.name ?? "Unknown"}
                    </span>
                  </p>

                  <p className="text-lg">
                    Address:{" "}
                    <span className="font-semibold">
                      {order.shippingAddress}
                    </span>
                  </p>

                  <p className="text-lg">
                    Total:{" "}
                    <span className="font-bold">${order.totalPrice}</span>
                  </p>
                </div>

                <div className="min-w-64">
                  <label className="block font-bold mb-2">Order Status</label>
                  <select
                    value={order.status}
                    disabled={updatingOrderId === order.id}
                    onChange={(event) =>
                      updateStatus(order.id, event.target.value)
                    }
                    className="w-full border rounded-lg p-3"
                  >
                    {orderStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <label className="mt-4 block font-bold mb-2">Delivery Rider</label>
                  <select
                    value={order.rider?.id ?? ""}
                    disabled={updatingOrderId === order.id}
                    onChange={(event) => assignRider(order.id, Number(event.target.value))}
                    className="w-full border rounded-lg p-3"
                  >
                    <option value="">Assign a rider</option>
                    {riders.map((rider) => <option key={rider.id} value={rider.id}>{rider.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="mt-6 border-t pt-6">
                <h3 className="font-bold mb-3">Products</h3>
                <div className="grid gap-2">
                  {order.items?.map((item) => (
                    <p key={item.id} className="text-gray-700">
                      {item.product?.name} x {item.quantity} - ${item.price}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {orders.length === 0 && (
            <div className="bg-white rounded-xl shadow-md p-10 text-center">
              <h2 className="text-3xl font-bold text-gray-500">
                No orders found
              </h2>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
