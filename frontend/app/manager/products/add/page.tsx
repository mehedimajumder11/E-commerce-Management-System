"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../../../lib/api";
import { requireManager } from "../../lib";
import {
  emptyProductForm,
  ProductForm,
  productPayload,
} from "../product-form";

export default function AddManagerProductPage() {
  const router = useRouter();
  const [form, setForm] = useState(emptyProductForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void requireManager(router);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [router]);

  const addProduct = async () => {
    try {
      setSaving(true);
      await api.post("/manager/product", productPayload(form));
      alert("Product added successfully");
      router.push("/manager/products");
    } catch (error) {
      alert(getApiMessage(error, "Failed to add product"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/manager/products"
          className="inline-block mb-6 text-teal-700 font-bold"
        >
          {"<-"} Back To Products
        </Link>

        <h1 className="text-5xl font-bold text-teal-700 mb-8">Add Product</h1>

        <ProductForm
          form={form}
          saving={saving}
          submitLabel="Add Product"
          onChange={setForm}
          onSubmit={addProduct}
        />
      </div>
    </div>
  );
}
