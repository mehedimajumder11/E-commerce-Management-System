"use client";

import { useEffect, useState } from "react";

import axios from "axios";

import Link from "next/link";

import { useParams } from "next/navigation";

export default function OrderDetailsPage() {

  const params = useParams();

  const id = params.id;

  const [order, setOrder] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  // Fetch Single Order

  useEffect(() => {

    if (id) {

      fetchOrder();
    }

  }, [id]);

  const fetchOrder = async () => {

    try {

      const token =
        localStorage.getItem("token");

      const response = await axios.get(

        `${process.env.NEXT_PUBLIC_API_URL}/customer/order/${id}`,

        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      console.log(response.data);

      setOrder(response.data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);
    }
  };

  // Loading

  if (loading) {

    return (

      <div className="min-h-screen flex justify-center items-center">

        <h1 className="text-3xl font-bold text-teal-700">

          Loading Order...

        </h1>

      </div>
    );
  }

  // Order Not Found

  if (!order) {

    return (

      <div className="min-h-screen flex justify-center items-center">

        <h1 className="text-4xl font-bold text-red-500">

          Order Not Found

        </h1>

      </div>
    );
  }

  return (

    <div className="min-h-screen bg-gray-100 p-8">

      <div className="max-w-5xl mx-auto">

        <h1 className="text-5xl font-bold text-teal-700 mb-10">

          Order Details

        </h1>

        {/* ORDER INFO */}

        <div className="bg-white rounded-2xl shadow-md p-8 mb-8">

          <div className="space-y-6">

            {/* ORDER ID */}

            <div className="border-b pb-4">

              <h2 className="text-gray-500 text-lg">

                Order ID

              </h2>

              <p className="text-3xl font-bold">

                #{order.id}

              </p>

            </div>

            {/* STATUS */}

            <div className="border-b pb-4">

              <h2 className="text-gray-500 text-lg">

                Status

              </h2>

              <p className="text-2xl font-bold text-green-600">

                {order.status}

              </p>

            </div>

            {/* ADDRESS */}

            <div className="border-b pb-4">

              <h2 className="text-gray-500 text-lg">

                Shipping Address

              </h2>

              <p className="text-xl font-semibold">

                {order.shippingAddress}

              </p>

            </div>

            {/* TOTAL */}

            <div>

              <h2 className="text-gray-500 text-lg">

                Total Price

              </h2>

              <p className="text-4xl font-bold text-teal-700">

                ${order.totalPrice}

              </p>

            </div>

          </div>

        </div>

        {/* ORDER ITEMS */}

        <div className="bg-white rounded-2xl shadow-md p-8 mb-8">

          <h2 className="text-3xl font-bold mb-8">

            Ordered Products

          </h2>

          {

            order.items &&
            order.items.length > 0 ? (

              <div className="space-y-6">

                {order.items.map((item: any) => (

                  <div
                    key={item.id}
                    className="flex justify-between items-center border-b pb-6"
                  >

                    {/* LEFT */}

                    <div>

                      <h3 className="text-2xl font-bold text-teal-700">

                        {item.product?.name}

                      </h3>

                      <p className="text-gray-500 mt-2">

                        Quantity:
                        {" "}
                        {item.quantity}

                      </p>

                    </div>

                    {/* RIGHT */}

                    <div className="text-right">

                      <p className="text-2xl font-bold">

                        ${item.price}

                      </p>

                      <p className="text-gray-500 mt-2">

                        Each:
                        {" "}
                        ${item.product?.price}

                      </p>

                    </div>

                  </div>
                ))}

              </div>

            ) : (

              <p className="text-gray-500 text-xl">

                No Ordered Products Found

              </p>
            )
          }

        </div>

        {/* BACK BUTTON */}

        <Link href="/orders">

          <button className="bg-teal-700 text-white px-8 py-4 rounded-xl text-xl font-bold hover:bg-teal-800 transition cursor-pointer">

            ← Back To Orders

          </button>

        </Link>

      </div>

    </div>
  );
}