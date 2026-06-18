"use client";

import { useState } from "react";
import { ApiResponse } from "@/types/api";

interface DeleteConfirmDialogProps {
  productId: string;
  productName: string;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * Modal dialog that asks the user to confirm product deletion.
 * On confirm, sends DELETE to /api/products/[id].
 * On cancel, closes without side effects.
 */
export default function DeleteConfirmDialog({
  productId,
  productName,
  onClose,
  onSuccess,
}: DeleteConfirmDialogProps) {
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
      });

      const data: ApiResponse = await response.json();

      if (data.success) {
        onSuccess();
        onClose();
      } else {
        setError(data.error ?? "No se pudo eliminar el producto");
      }
    } catch {
      setError("Error de conexión. No se pudo eliminar el producto.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Semi-transparent backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={handleCancel}
        aria-hidden="true"
      />

      {/* Dialog content */}
      <div
        className="relative bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
      >
        <h2
          id="delete-dialog-title"
          className="text-lg font-semibold text-gray-900 mb-4"
        >
          Confirmar eliminación
        </h2>

        <p className="text-gray-700 mb-6">
          ¿Estás seguro de eliminar el producto &apos;{productName}&apos;?
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isDeleting}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-50"
          >
            {isDeleting ? "Eliminando..." : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}
