"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { api, getApiMessage } from "../../lib/api";
import type { Product } from "../../types";

export interface ProductFormState {
  name: string;
  description: string;
  price: string;
  stock: string;
  image: string;
}

export const emptyProductForm: ProductFormState = {
  name: "",
  description: "",
  price: "",
  stock: "",
  image: "",
};

export function formFromProduct(product: Product): ProductFormState {
  return {
    name: product.name,
    description: product.description,
    price: String(product.price),
    stock: String(product.stock),
    image: product.image ?? "",
  };
}

export function productPayload(form: ProductFormState) {
  return {
    name: form.name,
    description: form.description,
    price: Number(form.price),
    stock: Number(form.stock),
    image: form.image || undefined,
  };
}

export function ProductForm({
  form,
  saving,
  submitLabel,
  onChange,
  onSubmit,
}: {
  form: ProductFormState;
  saving: boolean;
  submitLabel: string;
  onChange: (form: ProductFormState) => void;
  onSubmit: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const updateField = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    onChange({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const uploadImage = async (file?: File) => {
    if (!file) {
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      setUploading(true);
      const response = await api.post<{
        filename: string;
      }>("/manager/product/image", formData);

      onChange({
        ...form,
        image: response.data.filename,
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      alert(getApiMessage(error, "Failed to upload image"));
    } finally {
      setUploading(false);
      setIsDragging(false);
    }
  };

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
  const imagePreview = form.image ? `${apiUrl}/uploads/${form.image}` : "";

  return (
    <div className="bg-white/95 rounded-2xl shadow-xl border border-white p-8">
      <div className="grid gap-6">
        <div>
          <label className="block font-bold mb-2">Product Name</label>
          <input
            name="name"
            value={form.name}
            onChange={updateField}
            className="w-full border border-gray-200 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-teal-600"
            placeholder="Product name"
          />
        </div>

        <div>
          <label className="block font-bold mb-2">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={updateField}
            className="w-full border border-gray-200 rounded-xl p-4 h-32 focus:outline-none focus:ring-2 focus:ring-teal-600"
            placeholder="Product description"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block font-bold mb-2">Price</label>
            <input
              name="price"
              type="number"
              min="0"
              value={form.price}
              onChange={updateField}
              className="w-full border border-gray-200 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-teal-600"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block font-bold mb-2">Stock</label>
            <input
              name="stock"
              type="number"
              min="0"
              value={form.stock}
              onChange={updateField}
              className="w-full border border-gray-200 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-teal-600"
              placeholder="0"
            />
          </div>
        </div>

        <div className="grid gap-3">
          <label className="block font-bold">Product Image</label>
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              void uploadImage(event.dataTransfer.files[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 cursor-pointer transition ${
              isDragging
                ? "border-teal-600 bg-teal-50"
                : "border-gray-300 bg-gray-50 hover:border-teal-500"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => void uploadImage(event.target.files?.[0])}
            />

            <div className="flex flex-col md:flex-row gap-5 items-center">
              <div className="w-32 h-32 rounded-xl bg-white border border-gray-200 overflow-hidden flex items-center justify-center text-gray-400">
                {imagePreview ? (
                  <Image
                    src={imagePreview}
                    alt="Product preview"
                    width={128}
                    height={128}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-bold">Image</span>
                )}
              </div>

              <div>
                <p className="text-xl font-bold text-gray-800">
                  {uploading ? "Uploading..." : "Drop image here or choose file"}
                </p>
                <p className="text-gray-500 mt-2">
                  JPG, PNG, WebP, or any image file up to 10MB.
                </p>
                {form.image && (
                  <p className="text-sm text-teal-700 font-semibold mt-3">
                    Saved as: {form.image}
                  </p>
                )}
              </div>
            </div>
          </div>

          <label className="block font-bold mt-2">Image Filename</label>
          <input
            name="image"
            value={form.image}
            onChange={updateField}
            className="w-full border border-gray-200 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-teal-600"
            placeholder="example.jpg"
          />
        </div>

        <button
          onClick={onSubmit}
          disabled={saving}
          className="bg-teal-700 text-white py-4 rounded-xl text-xl font-bold cursor-pointer disabled:bg-gray-400 shadow-lg hover:bg-teal-800 transition"
        >
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </div>
  );
}
