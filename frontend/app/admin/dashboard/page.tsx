"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../../lib/api";
import type { Order } from "../../types";
import { requireAdmin } from "../lib";

interface DashboardData {
  totalUsers: number; activeUsers: number; totalProducts: number; totalOrders: number;
  deliveredRevenue: number; usersByRole: Record<string, number>; recentOrders: Order[];
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!(await requireAdmin(router))) return;
    try {
      setData((await api.get<DashboardData>("/admin/dashboard")).data);
      setError("");
    } catch (requestError) {
      setError(getApiMessage(requestError, "Could not load admin dashboard"));
    }
  }, [router]);

  useEffect(() => { const id = window.setTimeout(() => void load(), 0); return () => clearTimeout(id); }, [load]);

  if (error) return <main className="min-h-screen grid place-items-center px-5"><div className="max-w-lg rounded-lg border border-red-200 bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-black text-red-700">Admin dashboard unavailable</h1><p className="mt-3 text-gray-600">{error}</p><button onClick={() => void load()} className="mt-6 rounded-lg bg-gray-900 px-5 py-3 font-bold text-white">Try again</button></div></main>;
  if (!data) return <main className="min-h-screen grid place-items-center text-2xl font-bold text-teal-700">Loading administration...</main>;

  const stats = [["Total users", data.totalUsers], ["Active users", data.activeUsers], ["Products", data.totalProducts], ["Orders", data.totalOrders]];
  return <main className="min-h-screen px-5 py-10"><div className="mx-auto max-w-7xl">
    <header className="mb-8 flex flex-wrap items-end justify-between gap-5"><div><p className="font-bold uppercase text-teal-700">System overview</p><h1 className="text-4xl font-black">Admin dashboard</h1></div><div className="flex gap-3"><Link href="/admin/users" className="rounded-lg bg-teal-700 px-5 py-3 font-bold text-white">Manage users</Link><Link href="/admin/orders" className="rounded-lg bg-gray-900 px-5 py-3 font-bold text-white">Monitor orders</Link></div></header>
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map(([label, value]) => <div key={label} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"><p className="text-gray-500">{label}</p><p className="mt-2 text-4xl font-black text-teal-700">{value}</p></div>)}</section>
    <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_2fr]">
      <div className="rounded-lg border border-gray-200 bg-gray-900 p-6 text-white"><p className="text-gray-300">Delivered revenue</p><p className="mt-2 text-4xl font-black">${data.deliveredRevenue.toFixed(2)}</p><div className="mt-7 grid grid-cols-2 gap-3">{Object.entries(data.usersByRole).map(([role, count]) => <div key={role} className="rounded-lg bg-white/10 p-3"><p className="capitalize text-gray-300">{role}s</p><strong className="text-2xl">{count}</strong></div>)}</div></div>
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"><h2 className="border-b p-5 text-xl font-black">Recent orders</h2>{data.recentOrders.map((order) => <div key={order.id} className="grid grid-cols-[1fr_auto] gap-3 border-b border-gray-100 p-5"><div><strong>Order #{order.id}</strong><p className="text-sm text-gray-500">{order.customer?.name} · {order.rider?.name ?? "Unassigned"}</p></div><div className="text-right"><strong>${order.totalPrice}</strong><p className="text-sm text-teal-700">{order.status}</p></div></div>)}</div>
    </section>
  </div></main>;
}
