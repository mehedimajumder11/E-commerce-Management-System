"use client";

import { useState } from "react";

import axios from "axios";

import { registerSchema } from "../validation/customerschema";

export default function Register() {

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
  });

  const [errors, setErrors] = useState<any>({});

  const [formError, setFormError] = useState("");

  // Handle Input

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Handle Submit

  const handleSubmit = async (
    e: React.FormEvent
  ) => {

    e.preventDefault();

    // Zod Validation

    const result = registerSchema.safeParse(form);

    if (!result.success) {

      const fieldErrors: any = {};

      result.error.issues.forEach((err: any) => {

        fieldErrors[err.path[0]] = err.message;
      });

      setErrors(fieldErrors);

      setFormError(
        "Please fix the errors below."
      );

      return;
    }

    setErrors({});

    setFormError("");

    try {

      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
        form
      );

      alert("Registration Successful");

    } catch (error: any) {

      console.log(error.response.data);

      alert(error.response.data.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center px-4 py-10">

      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-lg">

        {/* Heading */}

        <h2 className="text-4xl font-bold text-center text-teal-700 mb-8">

          Customer Registration

        </h2>

        {/* Global Error */}

        {formError && (

          <p className="text-red-500 text-center mb-4">

            {formError}

          </p>
        )}

        <form onSubmit={handleSubmit}>

          {/* Name */}

          <div className="mb-4">

            <label className="block mb-2 font-medium">

              Name

            </label>

            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={form.name}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />

            {errors.name && (

              <p className="text-red-500 text-sm mt-1">

                {errors.name}

              </p>
            )}

          </div>

          {/* Email */}

          <div className="mb-4">

            <label className="block mb-2 font-medium">

              Email

            </label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />

            {errors.email && (

              <p className="text-red-500 text-sm mt-1">

                {errors.email}

              </p>
            )}

          </div>

          {/* Password */}

          <div className="mb-4">

            <label className="block mb-2 font-medium">

              Password

            </label>

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />

            {errors.password && (

              <p className="text-red-500 text-sm mt-1">

                {errors.password}

              </p>
            )}

          </div>

          {/* Phone */}

          <div className="mb-4">

            <label className="block mb-2 font-medium">

              Phone

            </label>

            <input
              type="text"
              name="phone"
              placeholder="Enter your phone number"
              value={form.phone}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />

            {errors.phone && (

              <p className="text-red-500 text-sm mt-1">

                {errors.phone}

              </p>
            )}

          </div>

          {/* Address */}

          <div className="mb-6">

            <label className="block mb-2 font-medium">

              Address

            </label>

            <input
              type="text"
              name="address"
              placeholder="Enter your address"
              value={form.address}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />

            {errors.address && (

              <p className="text-red-500 text-sm mt-1">

                {errors.address}

              </p>
            )}

          </div>

          {/* Register Button */}

          <button
            type="submit"
            className="w-full bg-teal-700 text-white py-3 rounded-lg hover:bg-teal-800 transition cursor-pointer"
          >

            Register

          </button>

        </form>

      </div>

    </div>
  );
}