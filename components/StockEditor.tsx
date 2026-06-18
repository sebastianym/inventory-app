"use client";

import { useState, useRef, useEffect } from "react";
import { ApiResponse } from "@/types/api";
import { Product } from "@/types/product";

interface StockEditorProps {
  productId: string;
  currentStock: number;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * Inline editor for updating a product's stock value.
 * Displays a numeric input with confirm/cancel actions.
 * Handles API communication and shows success/error feedback.
 */
export default function StockEditor({
  productId,
  currentStock,
  onClose,
  onSuccess,
}: StockEditorProps) {
  const [value, setValue] = useState<string>(String(currentStock));
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus the input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
      }
    };
  }, []);

  const handleConfirm = async () => {
    const numericValue = parseInt(value, 10);

    // Validate input range
    if (isNaN(numericValue) || numericValue < 0 || numericValue > 999999) {
      setError("El valor debe ser un entero entre 0 y 999,999");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: numericValue }),
      });

      const data: ApiResponse<Product> = await response.json();

      if (data.success) {
        setShowSuccess(true);
        // Show success indicator for at least 2 seconds, then close
        successTimeoutRef.current = setTimeout(() => {
          onSuccess();
          onClose();
        }, 2000);
      } else {
        // Restore previous value and show error
        setValue(String(currentStock));
        setError(data.error ?? "La actualización no se pudo completar");
        setIsSubmitting(false);
      }
    } catch {
      // Network error: restore previous value and show error
      setValue(String(currentStock));
      setError("La actualización no se pudo completar");
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleConfirm();
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleCancel();
    }
  };

  // Show success state
  if (showSuccess) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-green-600 font-medium text-sm" data-testid="success-indicator">
          ✓ Actualizado
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <input
        ref={inputRef}
        type="number"
        min={0}
        max={999999}
        step={1}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={isSubmitting}
        aria-label="Editar stock"
        className={`w-24 px-2 py-1 border rounded text-sm ${
          error ? "border-red-500" : "border-gray-300"
        } focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed`}
      />
      <button
        type="button"
        onClick={handleConfirm}
        disabled={isSubmitting}
        className="px-2 py-1 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Guardar
      </button>
      <button
        type="button"
        onClick={handleCancel}
        disabled={isSubmitting}
        className="px-2 py-1 bg-gray-200 text-gray-700 text-xs font-medium rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Cancelar
      </button>
      {error && (
        <span className="text-xs text-red-600 ml-1" data-testid="stock-error">
          {error}
        </span>
      )}
    </div>
  );
}
