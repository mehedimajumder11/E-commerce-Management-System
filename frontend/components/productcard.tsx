import Link from "next/link";

export default function ProductCard({
  product,
}: any) {

  return (
    <div className="bg-white rounded-xl shadow-md p-4 hover:shadow-xl transition">

      {/* Product Image */}

      <img
        src={`http://localhost:3000/uploads/${product.image}`}
        alt={product.name}
        className="w-full h-52 object-cover rounded-lg"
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

          <button className="mt-4 w-full bg-teal-700 text-white py-2 rounded-lg hover:bg-teal-800 transition cursor-pointer">

            View Details

          </button>

        </Link>

      </div>

    </div>
  );
}