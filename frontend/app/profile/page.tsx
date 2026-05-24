"use client";

import { useEffect, useState } from "react";

import axios from "axios";

export default function ProfilePage() {

  const [user, setUser] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  const [updating, setUpdating] =
    useState(false);

  const [form, setForm] =
    useState({

      name: "",

      email: "",

      phone: "",

      address: "",
    });

  // Fetch Profile

  useEffect(() => {

    fetchProfile();

  }, []);

  const fetchProfile = async () => {

    try {

      const token =
        localStorage.getItem("token");

      const storedUser = JSON.parse(

        localStorage.getItem("user")
        || "{}"
      );

      const response = await axios.get(

        `${process.env.NEXT_PUBLIC_API_URL}/customer/profile/${storedUser.id}`,

        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      setUser(response.data);

      setForm({

        name:
          response.data.name || "",

        email:
          response.data.email || "",

        phone:
          response.data.phone || "",

        address:
          response.data.address || "",
      });

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);
    }
  };

  // Handle Input

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {

    setForm({

      ...form,

      [e.target.name]:
        e.target.value,
    });
  };

  // Update Profile

  const updateProfile = async () => {

    try {

      setUpdating(true);

      const token =
        localStorage.getItem("token");

      const storedUser = JSON.parse(

        localStorage.getItem("user")
        || "{}"
      );

      const response = await axios.put(

        `${process.env.NEXT_PUBLIC_API_URL}/customer/profile/${storedUser.id}`,

        form,

        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      setUser(response.data);

      // UPDATE LOCAL STORAGE

      localStorage.setItem(

        "user",

        JSON.stringify(response.data)
      );

      alert(
        "Profile Updated Successfully"
      );

    } catch (error) {

      console.log(error);

      alert(
        "Failed To Update Profile"
      );

    } finally {

      setUpdating(false);
    }
  };

  // Loading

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

        <h1 className="text-5xl font-bold text-teal-700 mb-10">

          My Profile

        </h1>

        <div className="bg-white rounded-2xl shadow-md p-10">

          {/* NAME */}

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

          {/* EMAIL */}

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

          {/* PHONE */}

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

          {/* ADDRESS */}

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

          {/* ROLE */}

          <div className="mb-8">

            <label className="block text-lg font-bold text-gray-700 mb-2">

              Account Type

            </label>

            <div className="bg-gray-100 rounded-xl p-4 text-lg font-semibold text-teal-700">

              {user?.role}

            </div>

          </div>

          {/* BUTTON */}

          <button
            onClick={updateProfile}
            disabled={updating}
            className="w-full bg-teal-700 text-white py-4 rounded-xl text-xl font-bold hover:bg-teal-800 transition cursor-pointer disabled:bg-gray-400"
          >

            {

              updating

                ? "Updating Profile..."

                : "Update Profile"
            }

          </button>

        </div>

      </div>

    </div>
  );
}