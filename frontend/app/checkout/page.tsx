"use client";

import { useEffect, useState } from "react";

import axios from "axios";

import { useRouter } from "next/navigation";

export default function CheckoutPage() {

  const router = useRouter();

  const [cartItems, setCartItems] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [placingOrder, setPlacingOrder] =
    useState(false);

  const [totalPrice, setTotalPrice] =
    useState(0);

  const [
    shippingAddress,
    setShippingAddress,
  ] = useState("");

  // Fetch Cart

  useEffect(() => {

    fetchCart();

  }, []);

  const fetchCart = async () => {

    try {

      const token =
        localStorage.getItem("token");

      const user = JSON.parse(

        localStorage.getItem("user")
        || "{}"
      );

      // User not logged in

      if (!user.id || !token) {

        router.push("/login");

        return;
      }

      const response = await axios.get(

        `${process.env.NEXT_PUBLIC_API_URL}/customer/cart/${user.id}`,

        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      setCartItems(response.data);

      calculateTotal(response.data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);
    }
  };

  // Calculate Total

  const calculateTotal = (
    items: any[]
  ) => {

    const total = items.reduce(

      (sum, item) => {

        return (
          sum +
          item.product.price *
          item.quantity
        );
      },

      0
    );

    setTotalPrice(total);
  };

  // Place Order

  const placeOrder = async () => {

    try {

      // Empty Address

      if (
        !shippingAddress.trim()
      ) {

        alert(
          "Please enter shipping address"
        );

        return;
      }

      // Empty Cart

      if (cartItems.length === 0) {

        alert("Cart is empty");

        return;
      }

      setPlacingOrder(true);

      const token =
        localStorage.getItem("token");

      const user = JSON.parse(

        localStorage.getItem("user")
        || "{}"
      );

      const response =
        await axios.post(

          `${process.env.NEXT_PUBLIC_API_URL}/customer/order/${user.id}`,

          {
            shippingAddress,
          },

          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

      console.log(response.data);

      alert(
        "Order Placed Successfully"
      );

      // Redirect Orders Page

      router.push("/orders");

    } catch (error: any) {

      console.log(
        "ORDER ERROR:",
        error
      );

      console.log(
        "BACKEND:",
        error.response?.data
      );

      alert(

        error.response?.data?.message ||

        "Failed To Place Order"
      );

    } finally {

      setPlacingOrder(false);
    }
  };

  // Loading

  if (loading) {

    return (

      <div className="min-h-screen flex justify-center items-center">

        <h1 className="text-3xl font-bold text-teal-700">

          Loading Checkout...

        </h1>

      </div>
    );
  }

  return (

    <div className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-5xl mx-auto">

        {/* Heading */}

        <h1 className="text-5xl font-bold text-teal-700 mb-10">

          Checkout

        </h1>

        {/* Empty Cart */}

        {cartItems.length === 0 ? (

          <div className="bg-white rounded-xl shadow-md p-10 text-center">

            <h2 className="text-4xl font-bold text-gray-500">

              Your Cart Is Empty

            </h2>

          </div>

        ) : (

          <>

            {/* Order Summary */}

            <div className="bg-white rounded-xl shadow-md p-8 mb-8">

              <h2 className="text-3xl font-bold mb-8 text-teal-700">

                Order Summary

              </h2>

              <div className="space-y-6">

                {cartItems.map((item) => (

                  <div
                    key={item.id}
                    className="flex justify-between items-center border-b pb-6"
                  >

                    <div>

                      <h3 className="text-2xl font-bold text-gray-800">

                        {item.product.name}

                      </h3>

                      <p className="text-gray-500 mt-2 text-lg">

                        Quantity:
                        {" "}
                        {item.quantity}

                      </p>

                      <p className="text-gray-500 text-lg">

                        Price:
                        {" "}
                        $
                        {item.product.price}

                      </p>

                    </div>

                    <p className="text-2xl font-bold text-teal-700">

                      $
                      {item.product.price *
                        item.quantity}

                    </p>

                  </div>
                ))}

              </div>

              {/* Total */}

              <div className="mt-8 flex justify-between items-center">

                <h2 className="text-4xl font-bold">

                  Total

                </h2>

                <h2 className="text-5xl font-bold text-teal-700">

                  ${totalPrice}

                </h2>

              </div>

            </div>

            {/* Shipping Address */}

            <div className="bg-white rounded-xl shadow-md p-8">

              <h2 className="text-3xl font-bold mb-6 text-teal-700">

                Shipping Address

              </h2>

              <textarea
                value={shippingAddress}
                onChange={(e) =>
                  setShippingAddress(
                    e.target.value
                  )
                }
                placeholder="Enter your shipping address"
                className="w-full border-2 border-gray-300 rounded-xl p-5 h-40 resize-none focus:outline-none focus:border-teal-700 text-lg"
              />

              {/* Place Order */}

              <button
                onClick={placeOrder}
                disabled={placingOrder}
                className="mt-8 w-full bg-teal-700 text-white py-5 rounded-xl text-2xl font-bold hover:bg-teal-800 transition cursor-pointer disabled:bg-gray-400"
              >

                {placingOrder
                  ? "Placing Order..."
                  : "Place Order"}

              </button>

            </div>

          </>
        )}

      </div>

    </div>
  );
}