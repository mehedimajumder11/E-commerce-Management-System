"use client";

import { useEffect, useState } from "react";

import axios from "axios";
import Link from "next/link";

interface CartItem {

  id: number;

  quantity: number;

  product: {

    id: number;

    name: string;

    description: string;

    price: number;

    stock: number;

    image: string;
  };
}

export default function CartPage() {

  const [cartItems, setCartItems] =
    useState<CartItem[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [totalPrice, setTotalPrice] =
    useState(0);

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
    items: CartItem[]
  ) => {

    const total = items.reduce(

      (sum, item) => {

        return sum +
          item.product.price *
          item.quantity;
      },

      0
    );

    setTotalPrice(total);
  };

  // Increase Quantity

  const increaseQuantity = async (
    item: CartItem
  ) => {

    if (
      item.quantity >= item.product.stock
    ) {
      return;
    }

    try {

      const token =
        localStorage.getItem("token");

      await axios.patch(

        `${process.env.NEXT_PUBLIC_API_URL}/customer/cart/${item.id}`,

        {
          quantity:
            item.quantity + 1,
        },

        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      fetchCart();

    } catch (error) {

      console.log(error);
    }
  };

  // Decrease Quantity

  const decreaseQuantity = async (
    item: CartItem
  ) => {

    if (item.quantity <= 1) {
      return;
    }

    try {

      const token =
        localStorage.getItem("token");

      await axios.patch(

        `${process.env.NEXT_PUBLIC_API_URL}/customer/cart/${item.id}`,

        {
          quantity:
            item.quantity - 1,
        },

        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      fetchCart();

    } catch (error) {

      console.log(error);
    }
  };

  // Remove Item

  const removeItem = async (
    cartId: number
  ) => {

    try {

      const token =
        localStorage.getItem("token");

      await axios.delete(

        `${process.env.NEXT_PUBLIC_API_URL}/customer/cart/${cartId}`,

        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      fetchCart();

    } catch (error) {

      console.log(error);
    }
  };

  // Loading

  if (loading) {

    return (

      <div className="min-h-screen flex justify-center items-center">

        <h1 className="text-3xl font-bold text-teal-700">

          Loading Cart...

        </h1>

      </div>
    );
  }

  // Empty Cart

  if (cartItems.length === 0) {

    return (

      <div className="min-h-screen flex justify-center items-center">

        <h1 className="text-3xl font-bold text-gray-500">

          Your Cart Is Empty

        </h1>

      </div>
    );
  }

  return (

    <div className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-4xl font-bold text-teal-700 mb-8">

          Shopping Cart

        </h1>

        <div className="grid gap-6">

          {cartItems.map((item) => (

            <div
              key={item.id}
              className="bg-white rounded-xl shadow-md p-6 flex gap-6 items-center"
            >

              {/* Product Image */}

              <img
                src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${item.product.image}`}
                alt={item.product.name}
                className="w-36 h-36 object-cover rounded-lg"
              />

              {/* Product Info */}

              <div className="flex-1">

                <h2 className="text-2xl font-bold text-teal-700">

                  {item.product.name}

                </h2>

                <p className="text-gray-600 mt-2">

                  {item.product.description}

                </p>

                <p className="text-xl font-bold mt-4">

                  ${item.product.price}

                </p>

              </div>

              {/* Quantity Controls */}

              <div className="flex items-center gap-4">

                <button
                  onClick={() =>
                    decreaseQuantity(item)
                  }
                  className="bg-gray-200 px-4 py-2 rounded-lg text-xl font-bold cursor-pointer"
                >
                  -
                </button>

                <span className="text-2xl font-bold">

                  {item.quantity}

                </span>

                <button
                  onClick={() =>
                    increaseQuantity(item)
                  }
                  className="bg-gray-200 px-4 py-2 rounded-lg text-xl font-bold cursor-pointer"
                >
                  +
                </button>

              </div>

              {/* Subtotal */}

              <div className="text-right">

                <p className="text-xl font-bold mb-4">

                  $
                  {item.product.price *
                    item.quantity}

                </p>

                <button
                  onClick={() =>
                    removeItem(item.id)
                  }
                  className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 cursor-pointer"
                >
                  Remove
                </button>

              </div>

            </div>
          ))}
        </div>

        {/* Total Section */}

        <div className="bg-white rounded-xl shadow-md p-8 mt-8 flex justify-between items-center">

          <h2 className="text-3xl font-bold">

            Total:

          </h2>

          <h2 className="text-4xl font-bold text-teal-700">

            ${totalPrice}

          </h2>

        </div>

        <div className="mt-8 flex justify-center">

          <Link
          href="/checkout"
          className="bg-teal-700 text-white px-8 py-4 rounded-lg text-xl font-bold hover:bg-teal-800 transition cursor-pointer">
          Checkout
          </Link>

        </div>
 
      </div>

    </div>
  );
}