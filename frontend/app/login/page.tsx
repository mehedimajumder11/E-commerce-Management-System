"use client";

import { useState } from "react";

import axios from "axios";

import { useRouter } from "next/navigation";

import Link from "next/link";

import { loginSchema } from "../validation/customerschema";

export default function Login() {

  const router = useRouter();

  const [form, setForm] = useState({

    email: "",

    password: "",
  });

  const [errors, setErrors] =
    useState<any>({});

  const [formError, setFormError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  // HANDLE INPUT

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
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

      const fieldErrors: any = {};

      result.error.issues.forEach(
        (err: any) => {

          fieldErrors[
            err.path[0]
          ] = err.message;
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

      const response =
        await axios.post(

          `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,

          form
        );

      console.log(response.data);

      // SAVE TOKEN

      localStorage.setItem(

        "token",

        response.data.access_token
      );

      // SAVE USER

      localStorage.setItem(

        "user",

        JSON.stringify(
          response.data.user
        )
      );

      // UPDATE NAVBAR

      window.dispatchEvent(
        new Event("storage")
      );

      alert(
        "Login Successful"
      );

      // REDIRECT

      router.push("/products");

    } catch (error: any) {

      console.log(error);

      setFormError(
        "Invalid email or password."
      );

    } finally {

      setLoading(false);
    }
  };

  return (

    <div className="min-h-screen bg-gray-100 flex justify-center items-center px-4">

      <div className="bg-white shadow-xl rounded-2xl p-10 w-full max-w-md">

        {/* TITLE */}

        <h1 className="text-4xl font-bold text-center text-teal-700 mb-8">

          Customer Login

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

          Don't have an account?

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