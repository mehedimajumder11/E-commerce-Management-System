import Link from "next/link";
import type { Product } from "../app/types";

export default function ProductCard({
  product,
}: {
  product: Product;
}) {
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
  const imageUrl = product.image
    ? `${apiUrl}/uploads/${product.image}`
    : "/file.svg";

  return (
    <div className="bg-white/95 rounded-2xl shadow-lg border border-white p-4 hover:shadow-2xl transition">

      {/* Product Image */}

      <img
        src={imageUrl}
        alt={product.name}
        className="w-full h-52 object-cover rounded-xl bg-gray-100"
      />

      {/* Product Info */}

      <div className="mt-4">

        <h2 className="text-2xl font-bold text-teal-700">

          {product.name}

        </h2>

        <p className="text-gray-600 mt-2">

          {product.description}

        </p>

        <p className="text-lg font-semibold mt-3 text-gray-800">

          ${product.price}

        </p>

        <p className="text-sm text-gray-500 mt-1">

          Stock: {product.stock}

        </p>

        {/* Details Button */}

        <Link href={`/products/${product.id}`}>

          <button className="mt-4 w-full bg-teal-700 text-white py-3 rounded-xl hover:bg-teal-800 transition cursor-pointer font-bold shadow-md">

            View Details

          </button>

        </Link>

      </div>

    </div>
  );
}
