import Image from "next/image";
import Link from "next/link";
import type { Product } from "../app/types";

function RatingLabel({
  rating,
  count,
}: {
  rating?: number | null;
  count?: number;
}) {
  if (!rating) {
    return (
      <p className="mt-3 text-sm font-semibold text-gray-500">
        No ratings yet
      </p>
    );
  }

  return (
    <p className="mt-3 text-sm font-bold text-amber-700">
      Rating {rating.toFixed(1)}/5{" "}
      <span className="font-semibold text-gray-500">({count ?? 0})</span>
    </p>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
  const imageUrl = product.image
    ? `${apiUrl}/uploads/${product.image}`
    : "/file.svg";

  return (
    <div className="bg-white/95 rounded-2xl shadow-lg border border-white p-4 hover:shadow-2xl transition">
      <Image
        src={imageUrl}
        alt={product.name}
        width={400}
        height={208}
        className="h-52 w-full rounded-xl bg-gray-100 object-cover"
      />

      <div className="mt-4">
        <h2 className="text-2xl font-bold text-teal-700">{product.name}</h2>
        <p className="mt-2 text-gray-600">{product.description}</p>
        <RatingLabel rating={product.averageRating} count={product.ratingCount} />
        <p className="mt-3 text-lg font-semibold text-gray-800">
          ${product.price}
        </p>
        <p className="mt-1 text-sm text-gray-500">Stock: {product.stock}</p>

        <Link href={`/products/${product.id}`}>
          <button className="mt-4 w-full bg-teal-700 text-white py-3 rounded-xl hover:bg-teal-800 transition cursor-pointer font-bold shadow-md">
            View Details
          </button>
        </Link>
      </div>
    </div>
  );
}
