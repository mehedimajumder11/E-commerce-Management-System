"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../lib/api";
import { getCurrentUser, setCurrentUser } from "../lib/auth";
import type { Order, User } from "../types";

interface RiderRating {
  averageRating: number | null;
  ratingCount: number;
}

function riderPaymentText(order: Order) {
  const method = order.paymentMethod.replaceAll("_", " ");

  if (order.status !== "Delivered") {
    return `Payment method: ${method}`;
  }

  return `Payment: ${order.paymentStatus} - ${method}`;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [riderOrders, setRiderOrders] = useState<Order[]>([]);
  const [riderRating, setRiderRating] = useState<RiderRating>({
    averageRating: null,
    ratingCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const fetchProfile = useCallback(async () => {
    const storedUser = await getCurrentUser();

    if (!storedUser) {
      router.push("/login");
      setLoading(false);
      return;
    }

    try {
      const response =
        storedUser.role === "rider"
          ? await api.get<User>("/rider/profile")
          : await api.get<User>(`/customer/profile/${storedUser.id}`);

      if (storedUser.role === "rider") {
        const [ordersResponse, ratingResponse] = await Promise.all([
          api.get<Order[]>("/rider/orders"),
          api.get<RiderRating>("/rider/rating"),
        ]);
        setRiderOrders(ordersResponse.data);
        setRiderRating(ratingResponse.data);
      }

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

      const endpoint =
        user.role === "rider" ? "/rider/profile" : `/customer/profile/${user.id}`;

      const response = await api.put<{
        message: string;
        user: User;
      }>(endpoint, form);

      const updatedUser = response.data.user ?? response.data;
      setUser(updatedUser);
      setCurrentUser(updatedUser);
      alert(response.data.message ?? "Profile updated successfully");
    } catch (error) {
      console.log(error);
      alert(getApiMessage(error, "Failed To Update Profile"));
    } finally {
      setUpdating(false);
    }
  };

  const uploadRiderPhoto = async (file?: File) => {
    if (!file || user?.role !== "rider") {
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      setUploadingPhoto(true);
      const response = await api.post<{
        message: string;
        user: User;
      }>("/rider/profile/photo", formData);

      setUser(response.data.user);
      setCurrentUser(response.data.user);
      alert(response.data.message);
    } catch (error) {
      alert(getApiMessage(error, "Failed to upload profile photo"));
    } finally {
      setUploadingPhoto(false);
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
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-bold text-teal-700 mb-10">My Profile</h1>

        {user?.role === "rider" && (
          <div className="mb-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl bg-white p-8 shadow-md">
              <p className="text-gray-500">Profile photo</p>
              <div className="mt-4 flex items-center gap-5">
                <div className="h-24 w-24 overflow-hidden rounded-full border border-gray-200 bg-gray-100">
                  {user.profileImage ? (
                    <Image
                      src={`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"}/uploads/${user.profileImage}`}
                      alt={user.name}
                      width={96}
                      height={96}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-3xl font-black text-teal-700">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <label className="cursor-pointer rounded-xl bg-teal-700 px-5 py-3 font-bold text-white hover:bg-teal-800">
                  {uploadingPhoto ? "Uploading..." : "Upload Photo"}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingPhoto}
                    onChange={(event) =>
                      void uploadRiderPhoto(event.target.files?.[0])
                    }
                    className="hidden"
                  />
                </label>
              </div>
              <p className="mt-3 text-sm text-gray-500">
                JPG, PNG, or WebP up to 10MB.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-8 shadow-md">
              <p className="text-gray-500">Overall rating</p>
              <h2 className="mt-3 text-4xl font-black text-amber-600">
                {riderRating.averageRating
                  ? `${riderRating.averageRating.toFixed(1)}/5`
                  : "No rating"}
              </h2>
              <p className="mt-2 text-sm font-semibold text-gray-500">
                {riderRating.ratingCount} review
                {riderRating.ratingCount === 1 ? "" : "s"}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-8 shadow-md">
              <p className="text-gray-500">Completed deliveries</p>
              <h2 className="mt-3 text-4xl font-black text-teal-700">
                {riderOrders.filter((order) => order.status === "Delivered").length}
              </h2>
            </div>
            <div className="rounded-2xl bg-white p-8 shadow-md">
              <p className="text-gray-500">Assigned deliveries</p>
              <h2 className="mt-3 text-4xl font-black text-teal-700">
                {riderOrders.length}
              </h2>
            </div>
          </div>
        )}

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

        {user?.role === "rider" && (
          <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-md">
            <div className="border-b border-gray-100 p-6">
              <h2 className="text-3xl font-bold text-teal-700">
                Working history
              </h2>
            </div>
            {riderOrders.map((order) => (
              <div
                key={order.id}
                className="grid gap-4 border-b border-gray-100 p-6 md:grid-cols-[1fr_2fr_auto]"
              >
                <div>
                  <p className="text-xl font-black">Order #{order.id}</p>
                  <p className="text-sm font-semibold text-gray-500">
                    {order.customer?.name ?? "Customer unavailable"}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">
                    {order.shippingAddress}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {riderPaymentText(order)}
                  </p>
                </div>
                <div className="md:text-right">
                  <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-sm font-bold text-gray-700">
                    {order.status}
                  </span>
                  <p className="mt-2 font-bold text-amber-700">
                    {order.riderRating
                      ? `Rating ${order.riderRating}/5`
                      : "Not rated"}
                  </p>
                </div>
              </div>
            ))}
            {!riderOrders.length && (
              <p className="p-10 text-center text-gray-500">
                No delivery history yet.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
