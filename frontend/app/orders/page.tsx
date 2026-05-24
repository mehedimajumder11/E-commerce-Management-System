"use client";

import { useEffect, useState } from "react";

import axios from "axios";

import Link from "next/link";

export default function OrdersPage() {

  const [orders, setOrders] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(true);

  // Fetch Orders

  useEffect(() => {

    fetchOrders();

  }, []);

  const fetchOrders = async () => {

    try {

      const token =
        localStorage.getItem("token");

      const user = JSON.parse(

        localStorage.getItem("user")
        || "{}"
      );

      const response = await axios.get(

        `${process.env.NEXT_PUBLIC_API_URL}/customer/orders/${user.id}`,

        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      console.log(response.data);

      setOrders(response.data);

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

          Loading Orders...

        </h1>

      </div>
    );
  }

  return (

    <div className="min-h-screen bg-gray-100 p-8">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-5xl font-bold text-teal-700 mb-10">

          My Orders

        </h1>

        {orders.length === 0 ? (

          <div className="bg-white rounded-2xl shadow-md p-10 text-center">

            <h2 className="text-3xl font-bold text-gray-500">

              No Orders Found

            </h2>

          </div>

        ) : (

          <div className="space-y-8">

            {orders.map((order) => (

              <div
                key={order.id}
                className="bg-white rounded-2xl shadow-md p-8 flex flex-col md:flex-row md:justify-between md:items-center"
              >

                {/* LEFT SIDE */}

                <div>

                  <h2 className="text-4xl font-bold text-teal-700 mb-4">

                    Order #{order.id}

                  </h2>

                  <p className="text-xl mb-2">

                    Status:
                    {" "}

                    <span className="font-bold text-green-600">

                      {order.status}

                    </span>

                  </p>

                  <p className="text-xl mb-4">

                    Total:
                    {" "}

                    <span className="font-bold">

                      ${order.totalPrice}

                    </span>

                  </p>

                  {/* ORDER ITEMS */}

                  <div className="space-y-1">

                    {

                      order.items &&
                      order.items.length > 0 ? (

                        order.items.map(

                          (item: any) => (

                            <p
                              key={item.id}
                              className="text-gray-600"
                            >

                              {item.product?.name}
                              {" "}
                              ×
                              {" "}
                              {item.quantity}

                            </p>
                          )
                        )

                      ) : (

                        <p className="text-gray-400">

                          No Products

                        </p>
                      )
                    }

                  </div>

                </div>

                {/* BUTTON */}

                <div className="mt-6 md:mt-0">

                  <Link href={`/orders/${order.id}`}>

                    <button className="bg-teal-700 text-white px-8 py-4 rounded-xl text-xl font-bold hover:bg-teal-800 transition cursor-pointer">

                      View Details

                    </button>

                  </Link>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}