import axios from "axios";

import ProductCard from "../../components/productcard";

async function getProducts() {

  try {

    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_API_URL}/customer/products`
    );

    return response.data;

  } catch (error) {

    console.log(error);

    return [];
  }
}

export default async function ProductsPage() {

  const products = await getProducts();

  return (
    <div className="min-h-screen bg-gray-100 px-6 py-10">

      {/* Heading */}

      <h1 className="text-5xl font-bold text-center text-teal-700 mb-12">

        Our Products

      </h1>

      {/* Empty Products */}

      {products.length === 0 ? (

        <p className="text-center text-xl text-gray-600">

          No Products Found

        </p>

      ) : (

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">

          {products.map((product: any) => (

            <ProductCard
              key={product.id}
              product={product}
            />

          ))}

        </div>
      )}

    </div>
  );
}