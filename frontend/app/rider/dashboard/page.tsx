"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getStoredUser } from "../../lib/auth";

export default function RiderDashboardPage() {
  const router = useRouter();

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const user = getStoredUser();

      if (!user) {
        router.push("/login");
        return;
      }

      if (user.role !== "rider") {
        router.push("/");
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-md p-10">
        <h1 className="text-5xl font-bold text-teal-700 mb-4">
          Rider Dashboard
        </h1>
        <p className="text-xl text-gray-600">
          Delivery rider module pages are ready to build next.
        </p>
      </div>
    </div>
  );
}
