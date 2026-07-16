"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, getApiMessage } from "../../../lib/api";
import { getCurrentUser } from "../../../lib/auth";
import type { Order } from "../../../types";

const deliverySteps = ["Assigned", "Picked Up", "In Transit", "Delivered"];
const closedStatuses = ["Delivered", "Failed", "Cancelled"];

function getNextActions(status: string) {
  if (closedStatuses.includes(status)) return [];
  if (status === "Assigned") return ["Picked Up", "Failed"];
  if (status === "Picked Up") return ["In Transit", "Failed"];
  if (status === "In Transit") return ["Delivered", "Failed"];
  return ["Picked Up", "In Transit", "Delivered", "Failed"];
}

function paymentStatusText(order: Order) {
  if (order.status !== "Delivered") {
    return "Hidden until delivered";
  }

  return order.paymentStatus;
}

export default function RiderOrderPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const user = await getCurrentUser();
    if (!user) return router.push("/login");
    if (user.role !== "rider") return router.push("/");
    try {
      setOrder((await api.get<Order>(`/rider/order/${id}`)).data);
      setError("");
    }
    catch (requestError) {
      setError(getApiMessage(requestError, "Could not load delivery details"));
    }
  }, [id, router]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  const update = async (status: string) => {
    try {
      setUpdating(true);
      await api.patch(`/rider/order/${id}/status`, { status });
      await load();
    } catch (error) { alert(getApiMessage(error, "Could not update delivery")); }
    finally { setUpdating(false); }
  };

  if (error) {
    return (
      <main className="min-h-screen grid place-items-center px-5">
        <div className="max-w-lg rounded-lg border border-red-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-black text-red-700">Delivery unavailable</h1>
          <p className="mt-3 text-gray-600">{error}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => void load()} className="rounded-lg bg-gray-900 px-5 py-3 font-bold text-white">Try again</button>
            <Link href="/rider/dashboard" className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-bold">Back</Link>
          </div>
        </div>
      </main>
    );
  }

  if (!order) return <main className="min-h-screen grid place-items-center text-2xl font-bold text-teal-700">Loading delivery...</main>;

  const actions = getNextActions(order.status);
  const totalItems = order.items?.reduce((total, item) => total + item.quantity, 0) ?? 0;
  const currentStep = deliverySteps.includes(order.status) ? deliverySteps.indexOf(order.status) : -1;

  return (
    <main className="min-h-screen px-5 py-10"><div className="mx-auto max-w-5xl">
      <Link href="/rider/dashboard" className="font-bold text-teal-700">Back to deliveries</Link>
      <div className="mt-5 rounded-lg border border-gray-200 bg-white p-7 shadow-sm">
        <div className="flex flex-wrap justify-between gap-4"><div><p className="text-sm font-bold uppercase text-gray-500">Delivery</p><h1 className="text-4xl font-black">Order #{order.id}</h1></div><span className="h-fit rounded-full bg-teal-50 px-4 py-2 font-bold text-teal-800">{order.status}</span></div>
        <div className="my-7 grid gap-3 sm:grid-cols-4">
          {deliverySteps.map((step, index) => {
            const complete = currentStep >= index;
            return (
              <div key={step} className={`rounded-lg border p-4 ${complete ? "border-teal-200 bg-teal-50 text-teal-900" : "border-gray-200 bg-gray-50 text-gray-500"}`}>
                <p className="text-sm font-bold">Step {index + 1}</p>
                <p className="mt-1 font-black">{step}</p>
              </div>
            );
          })}
        </div>
        <div className="my-7 grid gap-5 border-y border-gray-100 py-6 sm:grid-cols-2 lg:grid-cols-4"><div><p className="text-sm text-gray-500">Customer</p><p className="font-bold">{order.customer?.name ?? "Customer unavailable"}</p><p>{order.customer?.phone ?? "No phone added"}</p></div><div className="lg:col-span-2"><p className="text-sm text-gray-500">Delivery address</p><p className="font-bold">{order.shippingAddress}</p></div><div><p className="text-sm text-gray-500">Payment method</p><p className="font-bold capitalize">{order.paymentMethod.replaceAll("_", " ")}</p><p className="text-sm text-gray-500">Status: {paymentStatusText(order)}</p></div></div>
        <div className="mb-7 rounded-lg bg-amber-50 p-4">
          <p className="text-sm font-bold text-amber-900">Customer rider rating</p>
          <p className="mt-1 text-2xl font-black text-amber-700">
            {order.riderRating ? `★ ${order.riderRating}` : "Not rated yet"}
          </p>
        </div>
        <h2 className="mb-3 font-black">Items</h2>
        {order.items?.map((item) => <div key={item.id} className="flex justify-between border-b border-gray-100 py-3"><span>{item.product?.name ?? "Product unavailable"} x {item.quantity}</span><strong>${(item.price * item.quantity).toFixed(2)}</strong></div>)}
        <div className="mt-5 flex flex-wrap justify-between gap-3 text-lg"><span className="font-bold text-gray-600">{totalItems} item{totalItems === 1 ? "" : "s"}</span><strong className="text-teal-700">Total ${Number(order.totalPrice).toFixed(2)}</strong></div>
        {actions.length ? (
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{actions.map((status) => <button key={status} disabled={updating} onClick={() => update(status)} className="rounded-lg bg-gray-900 px-4 py-3 font-bold text-white disabled:bg-gray-300">{updating ? "Updating..." : status}</button>)}</div>
        ) : (
          <p className="mt-7 rounded-lg bg-gray-100 p-4 text-center font-bold text-gray-600">This delivery is closed.</p>
        )}
      </div>
    </div></main>
  );
}
