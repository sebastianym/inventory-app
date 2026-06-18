"use client";

import { useState, FormEvent } from "react";
import { ApiResponse } from "@/types/api";
import { Product } from "@/types/product";

interface AddProductFormProps {
  onSuccess: () => void;
}

interface FormErrors {
  name?: string;
  category?: string;
  price?: string;
  stock?: string;
  minStock?: string;
}

interface FormData {
  name: string;
  category: string;
  price: string;
  stock: string;
  minStock: string;
}

const initialFormData: FormData = {
  name: "",
  category: "",
  price: "",
  stock: "",
  minStock: "",
};

/**
 * Validates form data client-side before submission.
 * Returns an object with error messages for invalid fields, or empty object if valid.
 */
function validateForm(data: FormData): FormErrors {
  const errors: FormErrors = {};

  // Validate name: required, 1-100 chars, non-empty
  const trimmedName = data.name.trim();
  if (!trimmedName) {
    errors.name = "El nombre es obligatorio";
  } else if (trimmedName.length > 100) {
    errors.name = "El nombre no puede exceder 100 caracteres";
  }

  // Validate category: required, 1-50 chars, non-empty
  const trimmedCategory = data.category.trim();
  if (!trimmedCategory) {
    errors.category = "La categoría es obligatoria";
  } else if (trimmedCategory.length > 50) {
    errors.category = "La categoría no puede exceder 50 caracteres";
  }

  // Validate price: required, > 0
  const price = Number(data.price);
  if (data.price.trim() === "" || isNaN(price)) {
    errors.price = "El precio es obligatorio y debe ser numérico";
  } else if (price <= 0) {
    errors.price = "El precio debe ser mayor a 0";
  }

  // Validate stock: required, >= 0
  const stock = Number(data.stock);
  if (data.stock.trim() === "" || isNaN(stock)) {
    errors.stock = "El stock es obligatorio y debe ser numérico";
  } else if (stock < 0) {
    errors.stock = "El stock debe ser mayor o igual a 0";
  }

  // Validate minStock: required, > 0
  const minStock = Number(data.minStock);
  if (data.minStock.trim() === "" || isNaN(minStock)) {
    errors.minStock = "El stock mínimo es obligatorio y debe ser numérico";
  } else if (minStock <= 0) {
    errors.minStock = "El stock mínimo debe ser mayor a 0";
  }

  return errors;
}

/**
 * Form for adding new products to the inventory.
 * Performs client-side validation and POSTs to /api/products.
 */
export default function AddProductForm({ onSuccess }: AddProductFormProps) {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear field error on change
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    // Client-side validation
    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          category: formData.category.trim(),
          price: Number(formData.price),
          stock: Number(formData.stock),
          minStock: Number(formData.minStock),
        }),
      });

      const data: ApiResponse<Product> = await response.json();

      if (data.success) {
        // Reset form and trigger refresh
        setFormData(initialFormData);
        onSuccess();
      } else {
        setServerError(data.error ?? "Error al crear el producto");
      }
    } catch {
      setServerError("Error de conexión al crear el producto");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mb-6 p-4 border border-gray-200 rounded-lg">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Agregar Producto
      </h2>

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          {/* Name field */}
          <div>
            <label htmlFor="product-name" className="block text-sm font-medium text-gray-700 mb-1">
              Nombre
            </label>
            <input
              id="product-name"
              type="text"
              maxLength={100}
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className={`w-full px-3 py-2 border rounded-md text-sm ${
                errors.name ? "border-red-500" : "border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              disabled={isSubmitting}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Category field */}
          <div>
            <label htmlFor="product-category" className="block text-sm font-medium text-gray-700 mb-1">
              Categoría
            </label>
            <input
              id="product-category"
              type="text"
              maxLength={50}
              value={formData.category}
              onChange={(e) => handleChange("category", e.target.value)}
              className={`w-full px-3 py-2 border rounded-md text-sm ${
                errors.category ? "border-red-500" : "border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              disabled={isSubmitting}
            />
            {errors.category && (
              <p className="mt-1 text-xs text-red-600">{errors.category}</p>
            )}
          </div>

          {/* Price field */}
          <div>
            <label htmlFor="product-price" className="block text-sm font-medium text-gray-700 mb-1">
              Precio
            </label>
            <input
              id="product-price"
              type="number"
              step="0.01"
              min="0.01"
              value={formData.price}
              onChange={(e) => handleChange("price", e.target.value)}
              className={`w-full px-3 py-2 border rounded-md text-sm ${
                errors.price ? "border-red-500" : "border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              disabled={isSubmitting}
            />
            {errors.price && (
              <p className="mt-1 text-xs text-red-600">{errors.price}</p>
            )}
          </div>

          {/* Stock field */}
          <div>
            <label htmlFor="product-stock" className="block text-sm font-medium text-gray-700 mb-1">
              Stock
            </label>
            <input
              id="product-stock"
              type="number"
              step="1"
              min="0"
              value={formData.stock}
              onChange={(e) => handleChange("stock", e.target.value)}
              className={`w-full px-3 py-2 border rounded-md text-sm ${
                errors.stock ? "border-red-500" : "border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              disabled={isSubmitting}
            />
            {errors.stock && (
              <p className="mt-1 text-xs text-red-600">{errors.stock}</p>
            )}
          </div>

          {/* MinStock field */}
          <div>
            <label htmlFor="product-minstock" className="block text-sm font-medium text-gray-700 mb-1">
              Stock Mínimo
            </label>
            <input
              id="product-minstock"
              type="number"
              step="1"
              min="1"
              value={formData.minStock}
              onChange={(e) => handleChange("minStock", e.target.value)}
              className={`w-full px-3 py-2 border rounded-md text-sm ${
                errors.minStock ? "border-red-500" : "border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              disabled={isSubmitting}
            />
            {errors.minStock && (
              <p className="mt-1 text-xs text-red-600">{errors.minStock}</p>
            )}
          </div>
        </div>

        {/* Server error message */}
        {serverError && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
            {serverError}
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {isSubmitting ? "Agregando..." : "Agregar Producto"}
        </button>
      </form>
    </div>
  );
}
