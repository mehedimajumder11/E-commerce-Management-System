"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../../lib/api";
import { getCurrentUser } from "../../lib/auth";

export default function ProductActions({
  productId,
  initialStock,
}: {
  productId: number;
  initialStock: number;
}) {
  const router = useRouter();
  const [stock, setStock] = useState(initialStock);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addedQuantity, setAddedQuantity] = useState(0);
  const [cartMessage, setCartMessage] = useState("");

  const handleAddToCart = async () => {
    const user = await getCurrentUser();

    if (!user) {
      alert("Please Login First");
      router.push("/login");
      return;
    }

    if (quantity > stock) {
      setCartMessage("Selected quantity exceeds stock");
      return;
    }

    try {
      setAdding(true);
      setCartMessage("");

      await api.post(`/customer/cart/${user.id}`, {
        productId,
        quantity,
      });

      setStock((value) => Math.max(0, value - quantity));
      setAddedQuantity((value) => value + quantity);
      setCartMessage(`${quantity} item${quantity === 1 ? "" : "s"} added to cart.`);
      setQuantity(1);
    } catch (error) {
      setCartMessage(getApiMessage(error, "Failed to add product to cart"));
    } finally {
      setAdding(false);
    }
  };

  return (
    <>
      <div className="mb-8">
        {stock > 0 ? (
          <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
            In Stock : {stock}
          </span>
        ) : (
          <span className="bg-red-100 text-red-700 px-4 py-2 rounded-full text-sm font-semibold">
            Out Of Stock
          </span>
        )}
      </div>

      {stock > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">
            Select Quantity
          </h3>

          <div className="flex items-center gap-5">
            <button
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              disabled={quantity === 1}
              className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 text-2xl font-bold cursor-pointer disabled:opacity-50"
            >
              -
            </button>

            <span className="text-2xl font-bold text-gray-800 w-10 text-center">
              {quantity}
            </span>

            <button
              onClick={() => setQuantity((value) => Math.min(stock, value + 1))}
              disabled={quantity === stock}
              className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 text-2xl font-bold cursor-pointer disabled:opacity-50"
            >
              +
            </button>
          </div>
        </div>
      )}

      <button
        onClick={handleAddToCart}
        disabled={stock === 0 || adding}
        className={`py-4 rounded-xl text-lg font-semibold transition cursor-pointer disabled:opacity-50 ${
          addedQuantity > 0
            ? "bg-emerald-700 hover:bg-emerald-800 text-white"
            : "bg-teal-700 hover:bg-teal-800 text-white"
        }`}
      >
        {adding
          ? "Adding..."
          : addedQuantity > 0
            ? `Added ${addedQuantity} to Cart`
            : "Add To Cart"}
      </button>

      {cartMessage && (
        <div className="mt-4 rounded-xl bg-emerald-50 p-4 font-semibold text-emerald-800">
          {cartMessage}
        </div>
      )}

      {addedQuantity > 0 && (
        <Link
          href="/cart"
          className="mt-4 text-center rounded-xl border border-teal-700 py-4 text-lg font-bold text-teal-700 hover:bg-teal-50"
        >
          View Cart
        </Link>
      )}
    </>
  );
}
