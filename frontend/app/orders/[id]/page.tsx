"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api, getApiMessage } from "../../lib/api";
import { getCurrentUser } from "../../lib/auth";
import type { Order } from "../../types";

const ratingOptions = [1, 2, 3, 4, 5];

function RatingOptions({
  value,
  onChange,
}: {
  value?: number | null;
  onChange: (rating: number | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onChange(null)}
        className={`rounded-lg border px-4 py-2 font-bold ${
          value == null
            ? "border-gray-900 bg-gray-900 text-white"
            : "border-gray-300 bg-white text-gray-700"
        }`}
      >
        No rating
      </button>
      {ratingOptions.map((rating) => (
        <button
          key={rating}
          type="button"
          onClick={() => onChange(rating)}
          className={`rounded-lg border px-4 py-2 font-bold ${
            value === rating
              ? "border-amber-600 bg-amber-500 text-white"
              : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          {rating}
        </button>
      ))}
    </div>
  );
}

export default function OrderDetailsPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingRatings, setSavingRatings] = useState(false);

  useEffect(() => {
    async function fetchOrder() {
      const user = await getCurrentUser();

      if (!user) {
        router.push("/login");
        setLoading(false);
        return;
      }

      try {
        const response = await api.get<Order>(`/customer/order/${id}`);
        setOrder(response.data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      void fetchOrder();
    }
  }, [id, router]);

  const updateRiderRating = (rating: number | null) => {
    setOrder((currentOrder) =>
      currentOrder ? { ...currentOrder, riderRating: rating } : currentOrder,
    );
  };

  const updateProductRating = (orderItemId: number, rating: number | null) => {
    setOrder((currentOrder) =>
      currentOrder
        ? {
            ...currentOrder,
            items: currentOrder.items?.map((item) =>
              item.id === orderItemId ? { ...item, productRating: rating } : item,
            ),
          }
        : currentOrder,
    );
  };

  const saveRatings = async () => {
    if (!order) return;

    try {
      setSavingRatings(true);
      const response = await api.patch<{ order: Order }>(
        `/customer/order/${order.id}/ratings`,
        {
          riderRating: order.rider ? order.riderRating ?? null : null,
          productRatings: order.items?.map((item) => ({
            orderItemId: item.id,
            rating: item.productRating ?? null,
          })),
        },
      );

      setOrder(response.data.order);
      alert("Ratings saved successfully");
    } catch (error) {
      alert(getApiMessage(error, "Failed to save ratings"));
    } finally {
      setSavingRatings(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-3xl font-bold text-teal-700">Loading Order...</h1>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-4xl font-bold text-red-500">Order Not Found</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-5xl font-bold text-teal-700 mb-10">
          Order Details
        </h1>

        <div className="bg-white rounded-2xl shadow-md p-8 mb-8">
          <div className="space-y-6">
            <div className="border-b pb-4">
              <h2 className="text-gray-500 text-lg">Order ID</h2>
              <p className="text-3xl font-bold">#{order.id}</p>
            </div>

            <div className="border-b pb-4">
              <h2 className="text-gray-500 text-lg">Status</h2>
              <p className="text-2xl font-bold text-green-600">
                {order.status}
              </p>
            </div>

            <div className="border-b pb-4">
              <h2 className="text-gray-500 text-lg">Shipping Address</h2>
              <p className="text-xl font-semibold">{order.shippingAddress}</p>
            </div>

            <div className="border-b pb-4">
              <h2 className="text-gray-500 text-lg">Rider</h2>
              <p className="text-xl font-semibold">
                {order.rider?.name ?? "No rider assigned"}
              </p>
            </div>

            <div className="grid gap-5 border-b pb-4 sm:grid-cols-2">
              <div>
                <h2 className="text-gray-500 text-lg">Payment Method</h2>
                <p className="text-xl font-semibold capitalize">
                  {order.paymentMethod.replaceAll("_", " ")}
                </p>
              </div>
              <div>
                <h2 className="text-gray-500 text-lg">Payment Status</h2>
                <p className={`text-xl font-bold ${order.paymentStatus === "Paid" ? "text-emerald-700" : "text-amber-700"}`}>
                  {order.paymentStatus}
                </p>
                {order.paymentReference && <p className="mt-1 text-sm text-gray-500">Reference: {order.paymentReference}</p>}
              </div>
            </div>

            <div>
              <h2 className="text-gray-500 text-lg">Total Price</h2>
              <p className="text-4xl font-bold text-teal-700">
                ${order.totalPrice}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-8 mb-8">
          <h2 className="text-3xl font-bold mb-8">Ordered Products</h2>

          {order.items && order.items.length > 0 ? (
            <div className="space-y-6">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center border-b pb-6"
                >
                  <div>
                    <h3 className="text-2xl font-bold text-teal-700">
                      {item.product?.name}
                    </h3>

                    <p className="text-gray-500 mt-2">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-bold">${item.price}</p>

                    <p className="text-gray-500 mt-2">
                      Each: ${item.product?.price}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-xl">No Ordered Products Found</p>
          )}
        </div>

        {order.status === "Delivered" && (
          <div className="bg-white rounded-2xl shadow-md p-8 mb-8">
            <h2 className="text-3xl font-bold mb-2">Rate this order</h2>
            <p className="mb-8 text-gray-500">
              Ratings can be 1 to 5 stars, or left blank.
            </p>

            {order.rider && (
              <div className="mb-6 flex flex-col gap-3 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-xl font-bold text-teal-700">
                    Delivery rider
                  </h3>
                  <p className="text-gray-500">{order.rider.name}</p>
                </div>
                <RatingOptions
                  value={order.riderRating}
                  onChange={updateRiderRating}
                />
              </div>
            )}

            <div className="space-y-5">
              {order.items?.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 border-b pb-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <h3 className="text-xl font-bold text-teal-700">
                      {item.product?.name}
                    </h3>
                    <p className="text-gray-500">Product rating</p>
                  </div>
                  <RatingOptions
                    value={item.productRating}
                    onChange={(rating) => updateProductRating(item.id, rating)}
                  />
                </div>
              ))}
            </div>

            <button
              onClick={() => void saveRatings()}
              disabled={savingRatings}
              className="mt-8 rounded-xl bg-amber-600 px-8 py-4 text-xl font-bold text-white transition hover:bg-amber-700 disabled:bg-gray-400"
            >
              {savingRatings ? "Saving ratings..." : "Save ratings"}
            </button>
          </div>
        )}

        <Link href="/orders">
          <button className="bg-teal-700 text-white px-8 py-4 rounded-xl text-xl font-bold hover:bg-teal-800 transition cursor-pointer">
            {"<-"} Back To Orders
          </button>
        </Link>
      </div>
    </div>
  );
}
