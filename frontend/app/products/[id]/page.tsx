import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Product } from "../../types";
import ProductActions from "./product-actions";

export const dynamic = "force-dynamic";

async function getProduct(id: string) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

  try {
    const response = await fetch(`${apiUrl}/customer/products/${id}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as Product;
  } catch (error) {
    console.log(error);
    return null;
  }
}

export default async function ProductDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
  const imageUrl = product.image
    ? `${apiUrl}/uploads/${product.image}`
    : "/file.svg";

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-6">
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8 grid md:grid-cols-2 gap-10">
        <div className="w-full h-[400px]">
          <Image
            src={imageUrl}
            alt={product.name}
            width={600}
            height={400}
            className="w-full h-[400px] object-cover rounded-lg"
          />
        </div>

        <div className="p-10 flex flex-col justify-center">
          <h1 className="text-5xl font-bold text-teal-700 mb-5">
            {product.name}
          </h1>

          <p className="text-gray-600 text-lg leading-8 mb-8">
            {product.description}
          </p>

          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            ${product.price}
          </h2>

          <div className="mb-5 rounded-lg bg-amber-50 px-4 py-3 font-bold text-amber-800">
            {product.averageRating
              ? `Rating ${product.averageRating.toFixed(1)}/5 from ${product.ratingCount ?? 0} rating${product.ratingCount === 1 ? "" : "s"}`
              : "No ratings yet"}
          </div>

          {product.manager && (
            <p className="mb-5 text-sm font-semibold text-gray-500">
              Shop manager: {product.manager.name}
            </p>
          )}

          <ProductActions productId={product.id} initialStock={product.stock} />

          <Link
            href="/products"
            className="mt-8 inline-block text-teal-700 font-semibold hover:underline"
          >
            {"<-"} Back To Products
          </Link>
        </div>
      </div>
    </div>
  );
}
