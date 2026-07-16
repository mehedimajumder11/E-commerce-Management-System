"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api, getApiMessage } from "../../../lib/api";
import type { Product } from "../../../types";
import { requireManager } from "../../lib";
import {
  emptyProductForm,
  formFromProduct,
  ProductForm,
  productPayload,
} from "../product-form";

export default function EditManagerProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [form, setForm] = useState(emptyProductForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchProduct = useCallback(async () => {
    if (!(await requireManager(router))) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get<Product>(`/manager/product/${id}`);
      setForm(formFromProduct(response.data));
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchProduct();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchProduct]);

  const updateProduct = async () => {
    try {
      setSaving(true);
      await api.put(`/manager/product/${id}`, productPayload(form));
      alert("Product updated successfully");
      router.push("/manager/products");
    } catch (error) {
      alert(getApiMessage(error, "Failed to update product"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-3xl font-bold text-teal-700">
          Loading Product...
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/manager/products"
          className="inline-block mb-6 text-teal-700 font-bold"
        >
          {"<-"} Back To Products
        </Link>

        <h1 className="text-5xl font-bold text-teal-700 mb-8">
          Edit Product
        </h1>

        <ProductForm
          form={form}
          saving={saving}
          submitLabel="Update Product"
          onChange={setForm}
          onSubmit={updateProduct}
        />
      </div>
    </div>
  );
}
