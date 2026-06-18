"use client";

import { useState } from "react";
import { Product } from "@/types/product";
import StockEditor from "@/components/StockEditor";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";

interface ProductRowProps {
  product: Product;
  editingStockId: string | null;
  onEditStock: (id: string | null) => void;
  onRefresh: () => void;
}

/**
 * Renders a single product row in the inventory table.
 * Applies bg-red-50 when stock is below minStock.
 * Provides edit stock and delete action buttons.
 */
export default function ProductRow({
  product,
  editingStockId,
  onEditStock,
  onRefresh,
}: ProductRowProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState<boolean>(false);

  const isLowStock = product.stock < product.minStock;
  const isEditing = editingStockId === product.id;

  return (
    <>
      <tr className={isLowStock ? "bg-red-50" : ""}>
        <td className="px-6 py-4 whitespace-nowrap">{product.name}</td>
        <td className="px-6 py-4 whitespace-nowrap">{product.category}</td>
        <td className="px-6 py-4 whitespace-nowrap">{product.price.toFixed(2)}</td>
        <td className="px-6 py-4 whitespace-nowrap">
          {isEditing ? (
            <StockEditor
              productId={product.id}
              currentStock={product.stock}
              onClose={() => onEditStock(null)}
              onSuccess={onRefresh}
            />
          ) : (
            product.stock
          )}
        </td>
        <td className="px-6 py-4 whitespace-nowrap">{product.minStock}</td>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEditStock(product.id)}
              className="px-3 py-1 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100"
            >
              Edit Stock
            </button>
            <button
              onClick={() => setShowDeleteDialog(true)}
              className="px-3 py-1 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded hover:bg-red-100"
            >
              Delete
            </button>
          </div>
        </td>
      </tr>

      {showDeleteDialog && (
        <DeleteConfirmDialog
          productId={product.id}
          productName={product.name}
          onClose={() => setShowDeleteDialog(false)}
          onSuccess={onRefresh}
        />
      )}
    </>
  );
}
