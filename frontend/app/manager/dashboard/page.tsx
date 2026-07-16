"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import { requireManager } from "../lib";

interface ManagerDashboard {
  totalProducts: number;
  totalOrders: number;
  outOfStockProducts: number;
  pendingOrders: number;
  managerRating: number | null;
  managerRatingCount: number;
}

export default function ManagerDashboardPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<ManagerDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    if (!(await requireManager(router))) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get<ManagerDashboard>("/manager/dashboard");
      setDashboard(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchDashboard();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-3xl font-bold text-teal-700">
          Loading Dashboard...
        </h1>
      </div>
    );
  }

  const stats = [
    ["Products", dashboard?.totalProducts ?? 0],
    ["Orders", dashboard?.totalOrders ?? 0],
    ["Out Of Stock", dashboard?.outOfStockProducts ?? 0],
    ["Pending Orders", dashboard?.pendingOrders ?? 0],
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-5xl font-bold text-teal-700">
            Manager Dashboard
          </h1>

          <div className="flex gap-4">
            <Link
              href="/manager/products"
              className="bg-teal-700 text-white px-6 py-3 rounded-lg font-bold"
            >
              Products
            </Link>
            <Link
              href="/manager/orders"
              className="bg-gray-800 text-white px-6 py-3 rounded-lg font-bold"
            >
              Orders
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {stats.map(([label, value]) => (
            <div key={label} className="bg-white rounded-xl shadow-md p-8">
              <p className="text-gray-500 text-lg">{label}</p>
              <h2 className="text-5xl font-bold text-teal-700 mt-4">
                {value}
              </h2>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl bg-white p-8 shadow-md">
          <p className="text-gray-500 text-lg">Shop manager rating</p>
          <h2 className="mt-3 text-5xl font-bold text-amber-600">
            {dashboard?.managerRating
              ? `★ ${dashboard.managerRating.toFixed(1)}`
              : "No ratings yet"}
          </h2>
          <p className="mt-3 text-gray-600">
            Calculated from {dashboard?.managerRatingCount ?? 0} product rating
            {(dashboard?.managerRatingCount ?? 0) === 1 ? "" : "s"}.
          </p>
        </div>
      </div>
    </div>
  );
}
