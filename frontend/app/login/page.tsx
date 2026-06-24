"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import Link from "next/link";

import { loginSchema } from "../validation/customerschema";
import { api, getApiMessage } from "../lib/api";
import { homePathForRole, saveAuth } from "../lib/auth";
import type { User, UserRole } from "../types";

const roleOptions: Array<{ value: UserRole; label: string }> = [
  { value: "customer", label: "Customer" },
  { value: "manager", label: "Shop Manager" },
  { value: "rider", label: "Delivery Rider" },
  { value: "admin", label: "Admin" },
];

export default function Login() {

  const router = useRouter();

  const [form, setForm] = useState({

    email: "",

    password: "",

    role: "customer" as UserRole,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formError, setFormError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  // HANDLE INPUT

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {

    setForm({

      ...form,

      [e.target.name]:
        e.target.value,
    });
  };

  // HANDLE LOGIN

  const handleSubmit = async (
    e: React.FormEvent
  ) => {

    e.preventDefault();

    // ZOD VALIDATION

    const result =
      loginSchema.safeParse(form);

    if (!result.success) {

      const fieldErrors: Record<string, string> = {};

      result.error.issues.forEach(
        (err) => {

          fieldErrors[String(err.path[0])] = err.message;
        }
      );

      setErrors(fieldErrors);

      setFormError(
        "Please fix the errors below."
      );

      return;
    }

    setErrors({});

    setFormError("");

    try {

      setLoading(true);

      const response = await api.post<{
        access_token: string;
        user: User;
      }>("/auth/login", form);

      saveAuth(response.data.user, response.data.access_token);

      alert(
        "Login Successful"
      );

      // REDIRECT

      router.push(homePathForRole(response.data.user.role));

    } catch (error) {

      console.log(error);

      setFormError(
        getApiMessage(error, "Invalid email or password.")
      );

    } finally {

      setLoading(false);
    }
  };

  return (

    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dff8f2,#f8fafc_45%,#eef2ff)] flex justify-center items-center px-4 py-10">

      <div className="bg-white/90 backdrop-blur shadow-2xl border border-white rounded-2xl p-10 w-full max-w-md">

        {/* TITLE */}

        <h1 className="text-4xl font-bold text-center text-teal-700 mb-8">

          Sign in to ShopSphere

        </h1>

        {/* GLOBAL ERROR */}

        {

          formError && (

            <p className="text-red-500 text-center mb-4">

              {formError}

            </p>
          )
        }

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
        >

          <div className="mb-5">

            <label className="block text-lg font-semibold text-gray-700 mb-2">

              Account Type

            </label>

            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white"
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

          </div>

          {/* EMAIL */}

          <div className="mb-5">

            <label className="block text-lg font-semibold text-gray-700 mb-2">

              Email

            </label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />

            {

              errors.email && (

                <p className="text-red-500 text-sm mt-1">

                  {errors.email}

                </p>
              )
            }

          </div>

          {/* PASSWORD */}

          <div className="mb-6">

            <label className="block text-lg font-semibold text-gray-700 mb-2">

              Password

            </label>

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />

            {

              errors.password && (

                <p className="text-red-500 text-sm mt-1">

                  {errors.password}

                </p>
              )
            }

          </div>

          {/* BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-700 text-white py-4 rounded-lg text-lg font-bold hover:bg-teal-800 transition disabled:bg-gray-400 cursor-pointer"
          >

            {

              loading

                ? "Logging In..."

                : "Login"
            }

          </button>

        </form>

        {/* REGISTER LINK */}

        <p className="text-center mt-6 text-gray-600">

          Don&apos;t have an account?

          {" "}

          <Link
            href="/register"
            className="text-teal-700 font-bold hover:underline"
          >

            Register

          </Link>

        </p>

      </div>

    </div>
  );
}
