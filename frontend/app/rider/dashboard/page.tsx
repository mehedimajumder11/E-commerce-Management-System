"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../../lib/api";
import { getCurrentUser } from "../../lib/auth";
import type { Order } from "../../types";

const closedStatuses = ["Delivered", "Failed", "Cancelled"];
const priorityStatuses = ["Assigned", "Picked Up", "In Transit"];

function paymentSummary(order: Order) {
  const method = order.paymentMethod.replaceAll("_", " ");

  if (order.status !== "Delivered") {
    return `Payment method: ${method}`;
  }

  return `Payment: ${method} - ${order.paymentStatus}`;
}

interface RiderRating {
  averageRating: number | null;
  ratingCount: number;
}

export default function RiderDashboardPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [rating, setRating] = useState<RiderRating>({
    averageRating: null,
    ratingCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const user = await getCurrentUser();
    if (!user) return router.push("/login");
    if (user.role !== "rider") return router.push("/");

    setLoading(true);
    try {
      const [ordersResponse, ratingResponse] = await Promise.all([
        api.get<Order[]>("/rider/orders"),
        api.get<RiderRating>("/rider/rating"),
      ]);
      setOrders(ordersResponse.data);
      setRating(ratingResponse.data);
      setError("");
    } catch (requestError) {
      setError(getApiMessage(requestError, "Could not load assigned deliveries"));
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  const active = orders.filter((order) => !closedStatuses.includes(order.status));
  const priority = active.filter((order) => priorityStatuses.includes(order.status));
  const waiting = active.filter((order) => !priorityStatuses.includes(order.status));
  const delivered = orders.filter((order) => order.status === "Delivered").length;

  if (loading) {
    return (
      <main className="min-h-screen grid place-items-center text-2xl font-bold text-teal-700">
        Loading deliveries...
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen grid place-items-center px-5">
        <div className="max-w-lg rounded-lg border border-red-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-black text-red-700">
            Delivery workspace unavailable
          </h1>
          <p className="mt-3 text-gray-600">{error}</p>
          <button
            onClick={() => void load()}
            className="mt-6 rounded-lg bg-gray-900 px-5 py-3 font-bold text-white"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  const renderDelivery = (order: Order) => (
    <Link
      key={order.id}
      href={`/rider/orders/${order.id}`}
      className="grid gap-3 border-b border-gray-100 px-6 py-5 hover:bg-teal-50 sm:grid-cols-[1fr_2fr_auto] sm:items-center"
    >
      <div>
        <p className="font-black">Order #{order.id}</p>
        <p className="text-sm text-gray-500">
          {order.customer?.name ?? "Customer unavailable"}
        </p>
      </div>
      <div>
        <p className="font-semibold text-gray-800">{order.shippingAddress}</p>
        <p className="mt-1 text-sm text-gray-500">
          {paymentSummary(order)}
        </p>
      </div>
      <div className="flex flex-col items-start gap-2 sm:items-end">
        <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-sm font-bold text-gray-700">
          {order.status}
        </span>
        {order.riderRating && (
          <span className="text-sm font-bold text-amber-700">
            Rating {order.riderRating}/5
          </span>
        )}
      </div>
    </Link>
  );

  const stats = [
    ["Assigned", orders.length],
    ["Needs action", priority.length],
    ["Delivered", delivered],
    [
      "Overall rating",
      rating.averageRating ? `${rating.averageRating.toFixed(1)}/5` : "None",
    ],
  ];

  return (
    <main className="min-h-screen px-5 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-bold uppercase text-teal-700">
              Delivery workspace
            </p>
            <h1 className="text-4xl font-black text-gray-900">
              Rider dashboard
            </h1>
          </div>
          <Link
            href="/profile"
            className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-bold"
          >
            My profile
          </Link>
        </div>

        <section className="mb-8 grid gap-4 sm:grid-cols-4">
          {stats.map(([label, value]) => (
            <div
              key={label}
              className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
            >
              <p className="text-gray-500">{label}</p>
              <p className="mt-2 text-4xl font-black text-teal-700">{value}</p>
              {label === "Overall rating" && (
                <p className="mt-2 text-sm font-semibold text-gray-500">
                  {rating.ratingCount} review
                  {rating.ratingCount === 1 ? "" : "s"}
                </p>
              )}
            </div>
          ))}
        </section>

        <div className="grid gap-6">
          <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 px-6 py-5">
              <h2 className="text-xl font-black">Needs action</h2>
            </div>
            {priority.map(renderDelivery)}
            {!priority.length && (
              <p className="p-8 text-center text-gray-500">
                No active deliveries need action right now.
              </p>
            )}
          </section>

          <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 px-6 py-5">
              <h2 className="text-xl font-black">Waiting to start</h2>
            </div>
            {waiting.map(renderDelivery)}
            {!waiting.length && (
              <p className="p-8 text-center text-gray-500">
                No waiting deliveries.
              </p>
            )}
          </section>

          <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 px-6 py-5">
              <h2 className="text-xl font-black">All assigned deliveries</h2>
            </div>
            {orders.map(renderDelivery)}
            {!orders.length && (
              <p className="p-10 text-center text-gray-500">
                No deliveries have been assigned yet.
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
