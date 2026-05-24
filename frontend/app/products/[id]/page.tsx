"use client";

import { useEffect, useState } from "react";

import axios from "axios";

import Link from "next/link";

import { useParams } from "next/navigation";

export default function ProductDetails() {

  const params = useParams();

  const id = params.id;

  const [product, setProduct] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [quantity, setQuantity] = useState(1);

  const [adding, setAdding] = useState(false);

  // Fetch Product

  useEffect(() => {

    const fetchProduct = async () => {

      try {

        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/customer/products/${id}`
        );

        setProduct(response.data);

      } catch (error) {

        console.log(error);
      }

      setLoading(false);
    };

    if (id) {

      fetchProduct();
    }

  }, [id]);

  // Increase Quantity

  const increaseQuantity = () => {

    // Cannot exceed stock

    if (quantity < product.stock) {

      setQuantity(quantity + 1);
    }
  };

  // Decrease Quantity

  const decreaseQuantity = () => {

    // Minimum quantity = 1

    if (quantity > 1) {

      setQuantity(quantity - 1);
    }
  };

  // Add To Cart

  const handleAddToCart = async () => {

  try {

    setAdding(true);

    // Get JWT Token

    const token = localStorage.getItem("token");

    // Get Logged In User

    const user = JSON.parse(
      localStorage.getItem("user") || "{}"
    );

    const userId = Number(user.id);

    // Login Check

    if (!token || !userId) {

      alert("Please Login First");

      return;
    }

    // Stock Validation

    if (quantity > product.stock) {

      alert("Selected quantity exceeds stock");

      return;
    }

    // Add To Cart Request

    const response = await axios.post(

      `${process.env.NEXT_PUBLIC_API_URL}/customer/cart/${userId}`,

      {
        productId: Number(product.id),
        quantity: Number(quantity),
      },

      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log(response.data);

    alert("Product Added To Cart Successfully");

  } catch (error: any) {

  console.log("FULL ERROR:", error);

  console.log("BACKEND RESPONSE:", error.response?.data);

  alert(
    JSON.stringify(error.response?.data)
  );
} finally {

    setAdding(false);
  }
};

  // Loading

  if (loading) {

    return (

      <div className="min-h-screen flex justify-center items-center">

        <h1 className="text-3xl font-bold text-gray-600">

          Loading Product...

        </h1>

      </div>
    );
  }

  // Product Not Found

  if (!product) {

    return (

      <div className="min-h-screen flex justify-center items-center">

        <h1 className="text-4xl font-bold text-red-500">

          Product Not Found

        </h1>

      </div>
    );
  }

  return (

    <div className="min-h-screen bg-gray py-10 px-6">

      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8 grid md:grid-cols-2 gap-10">

        {/* Product Image */}

        <div className="w-full h-[400px] object-cover rounded-lg">

          <img
            src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${product.image}`}
            alt={product.name}
            className="w-full h-[400px] object-cover rounded-lg"
          />

        </div>

        {/* Product Details */}

        <div className="p-10 flex flex-col justify-center">

          {/* Product Name */}

          <h1 className="text-5xl font-bold text-teal-700 mb-5">

            {product.name}

          </h1>

          {/* Description */}

          <p className="text-gray-600 text-lg leading-8 mb-8">

            {product.description}

          </p>

          {/* Price */}

          <h2 className="text-4xl font-bold text-gray-800 mb-4">

            ${product.price}

          </h2>

          {/* Stock */}

          <div className="mb-8">

            {

              product.stock > 0 ? (

                <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">

                  In Stock : {product.stock}

                </span>

              ) : (

                <span className="bg-red-100 text-red-700 px-4 py-2 rounded-full text-sm font-semibold">

                  Out Of Stock

                </span>

              )
            }

          </div>

          {/* Quantity Section */}

          {

            product.stock > 0 && (

              <div className="mb-8">

                <h3 className="text-lg font-semibold text-gray-700 mb-4">

                  Select Quantity

                </h3>

                <div className="flex items-center gap-5">

                  {/* Minus */}

                  <button
                    onClick={decreaseQuantity}
                    disabled={quantity === 1}
                    className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 text-2xl font-bold cursor-pointer disabled:opacity-50"
                  >

                    -

                  </button>

                  {/* Quantity */}

                  <span className="text-2xl font-bold text-gray-800 w-10 text-center">

                    {quantity}

                  </span>

                  {/* Plus */}

                  <button
                    onClick={increaseQuantity}
                    disabled={quantity === product.stock}
                    className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 text-2xl font-bold cursor-pointer disabled:opacity-50"
                  >

                    +

                  </button>

                </div>

                {/* Stock Warning */}

                {

                  quantity === product.stock && (

                    <p className="text-sm text-red-500 mt-3">

                      Maximum available stock selected

                    </p>
                  )
                }

              </div>
            )
          }

          {/* Add To Cart */}

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0 || adding}
            className="bg-teal-700 hover:bg-teal-800 text-white py-4 rounded-xl text-lg font-semibold transition cursor-pointer disabled:opacity-50"
          >

            {

              adding
              ? "Adding..."
              : "Add To Cart"
            }

          </button>

          {/* Back */}

          <Link
            href="/products"
            className="mt-8 inline-block text-teal-700 font-semibold hover:underline"
          >

            ← Back To Products

          </Link>

        </div>

      </div>

    </div>
  );
}