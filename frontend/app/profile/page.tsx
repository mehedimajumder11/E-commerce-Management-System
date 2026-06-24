"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../lib/api";
import { getStoredUser, saveAuth } from "../lib/auth";
import type { User } from "../types";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const fetchProfile = useCallback(async () => {
    const storedUser = getStoredUser();

    if (!storedUser) {
      router.push("/login");
      setLoading(false);
      return;
    }

    try {
      const response = await api.get<User>(`/customer/profile/${storedUser.id}`);
      setUser(response.data);
      setForm({
        name: response.data.name || "",
        email: response.data.email || "",
        phone: response.data.phone || "",
        address: response.data.address || "",
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchProfile();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchProfile]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const updateProfile = async () => {
    if (!user) {
      return;
    }

    try {
      setUpdating(true);

      const response = await api.put<{
        message: string;
        user: User;
      }>(`/customer/profile/${user.id}`, form);

      setUser(response.data.user);
      saveAuth(response.data.user, localStorage.getItem("token") ?? undefined);
      alert(response.data.message);
    } catch (error) {
      console.log(error);
      alert(getApiMessage(error, "Failed To Update Profile"));
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-3xl font-bold text-teal-700">
          Loading Profile...
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold text-teal-700 mb-10">My Profile</h1>

        <div className="bg-white rounded-2xl shadow-md p-10">
          <div className="mb-6">
            <label className="block text-lg font-bold text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full border rounded-xl p-4 text-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              placeholder="Enter your name"
            />
          </div>

          <div className="mb-6">
            <label className="block text-lg font-bold text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full border rounded-xl p-4 text-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              placeholder="Enter your email"
            />
          </div>

          <div className="mb-6">
            <label className="block text-lg font-bold text-gray-700 mb-2">
              Phone Number
            </label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="w-full border rounded-xl p-4 text-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              placeholder="Enter your phone number"
            />
          </div>

          <div className="mb-8">
            <label className="block text-lg font-bold text-gray-700 mb-2">
              Shipping Address
            </label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              className="w-full border rounded-xl p-4 text-lg h-32 resize-none focus:outline-none focus:ring-2 focus:ring-teal-600"
              placeholder="Enter your address"
            />
          </div>

          <div className="mb-8">
            <label className="block text-lg font-bold text-gray-700 mb-2">
              Account Type
            </label>
            <div className="bg-gray-100 rounded-xl p-4 text-lg font-semibold text-teal-700">
              {user?.role}
            </div>
          </div>

          <button
            onClick={updateProfile}
            disabled={updating}
            className="w-full bg-teal-700 text-white py-4 rounded-xl text-xl font-bold hover:bg-teal-800 transition cursor-pointer disabled:bg-gray-400"
          >
            {updating ? "Updating Profile..." : "Update Profile"}
          </button>
        </div>
      </div>
    </div>
  );
}
