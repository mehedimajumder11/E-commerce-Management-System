"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import type { Order } from "../../types";
import { requireAdmin } from "../lib";

export default function AdminOrdersPage() {
  const router = useRouter(); const [orders, setOrders] = useState<Order[]>([]); const [status, setStatus] = useState("all");
  const load = useCallback(async () => { if (!(await requireAdmin(router))) return; setOrders((await api.get<Order[]>("/admin/orders")).data); }, [router]);
  useEffect(() => { const id = setTimeout(() => void load(), 0); return () => clearTimeout(id); }, [load]);
  const statuses = useMemo(() => Array.from(new Set(orders.map((o) => o.status))), [orders]);
  const visible = status === "all" ? orders : orders.filter((o) => o.status === status);
  return <main className="min-h-screen px-5 py-10"><div className="mx-auto max-w-7xl"><header className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="font-bold uppercase text-teal-700">Operations</p><h1 className="text-4xl font-black">Order monitoring</h1></div><div className="flex gap-3"><select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border bg-white px-4 py-3"><option value="all">All statuses</option>{statuses.map((s) => <option key={s}>{s}</option>)}</select><Link href="/admin/dashboard" className="rounded-lg bg-gray-900 px-5 py-3 font-bold text-white">Dashboard</Link></div></header>
    <div className="grid gap-4">{visible.map((order) => <article key={order.id} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"><div className="grid gap-5 lg:grid-cols-[1fr_1fr_auto]"><div><p className="text-sm font-bold text-teal-700">ORDER #{order.id}</p><h2 className="text-xl font-black">{order.customer?.name}</h2><p className="text-gray-500">{order.customer?.email}</p></div><div><p className="text-sm text-gray-500">Delivery</p><p className="font-bold">{order.rider?.name ?? "Not assigned"}</p><p className="text-sm text-gray-500">{order.shippingAddress}</p></div><div className="lg:text-right"><span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-bold">{order.status}</span><p className="mt-3 text-2xl font-black">${order.totalPrice}</p></div></div><div className="mt-5 flex flex-wrap gap-3 border-t pt-4">{order.items?.map((item) => <span key={item.id} className="rounded-md bg-teal-50 px-3 py-2 text-sm text-teal-900">{item.product?.name} × {item.quantity}</span>)}</div></article>)}{!visible.length && <p className="rounded-lg bg-white p-10 text-center text-gray-500">No orders found.</p>}</div>
  </div></main>;
}
