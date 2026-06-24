"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../lib/api";
import type { UserRole } from "../types";
import { registerSchema } from "../validation/customerschema";

const roleOptions: Array<{
  value: UserRole;
  label: string;
  endpoint: string;
}> = [
  { value: "customer", label: "Customer", endpoint: "/auth/register/customer" },
  { value: "manager", label: "Shop Manager", endpoint: "/auth/register/manager" },
  { value: "rider", label: "Delivery Rider", endpoint: "/auth/register/rider" },
  { value: "admin", label: "Admin", endpoint: "/auth/register/admin" },
];

export default function Register() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("customer");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const result = registerSchema.safeParse(form);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};

      result.error.issues.forEach((err) => {
        fieldErrors[String(err.path[0])] = err.message;
      });

      setErrors(fieldErrors);
      setFormError("Please fix the errors below.");
      return;
    }

    const selectedRole = roleOptions.find((item) => item.value === role);

    if (!selectedRole) {
      setFormError("Please select a valid account type.");
      return;
    }

    setErrors({});
    setFormError("");

    try {
      setLoading(true);
      await api.post(selectedRole.endpoint, form);
      alert(`${selectedRole.label} registration successful`);
      router.push("/login");
    } catch (error) {
      console.log("FULL ERROR:", error);
      setFormError(getApiMessage(error, "Registration Failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dff8f2,#f8fafc_45%,#eef2ff)] flex justify-center items-center px-4 py-10">
      <div className="bg-white/90 backdrop-blur shadow-2xl border border-white rounded-2xl p-8 w-full max-w-lg">
        <h2 className="text-4xl font-bold text-center text-teal-700 mb-8">
          Create Account
        </h2>

        {formError && (
          <p className="text-red-500 text-center mb-4">{formError}</p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-2 font-medium">Account Type</label>
            <select
              value={role}
              onChange={(event) => setRole(event.target.value as UserRole)}
              className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white"
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="block mb-2 font-medium">Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={form.name}
              onChange={handleChange}
              className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block mb-2 font-medium">Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block mb-2 font-medium">Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block mb-2 font-medium">Phone</label>
            <input
              type="text"
              name="phone"
              placeholder="Enter your phone number"
              value={form.phone}
              onChange={handleChange}
              className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            {errors.phone && (
              <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
            )}
          </div>

          <div className="mb-6">
            <label className="block mb-2 font-medium">Address</label>
            <input
              type="text"
              name="address"
              placeholder="Enter your address"
              value={form.address}
              onChange={handleChange}
              className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            {errors.address && (
              <p className="text-red-500 text-sm mt-1">{errors.address}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-700 text-white py-4 rounded-xl hover:bg-teal-800 transition cursor-pointer disabled:bg-gray-400 font-bold shadow-lg"
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-600">
          Already have an account?{" "}
          <Link href="/login" className="text-teal-700 font-bold">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
