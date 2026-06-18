"use client";

import { useState, useEffect, useCallback } from "react";
import { Product } from "@/types/product";
import { ApiResponse } from "@/types/api";
import ProductTable from "@/components/ProductTable";
import AddProductForm from "@/components/AddProductForm";

/**
 * Main dashboard component that orchestrates the inventory UI.
 * Fetches products on mount and provides refresh capability to children.
 */
export default function InventoryDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [editingStockId, setEditingStockId] = useState<string | null>(null);

  // Fetch all products from the API
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/products");
      const data: ApiResponse<Product[]> = await response.json();

      if (!data.success) {
        setError(data.error ?? "No se pudieron cargar los productos");
        return;
      }

      setProducts(data.data ?? []);
    } catch {
      setError("No se pudieron cargar los productos");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch products on mount
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Refresh handler passed to children after create/update/delete
  const refreshProducts = useCallback(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Gestión de Inventario
      </h1>

      <AddProductForm onSuccess={refreshProducts} />

      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <p className="text-gray-500">Cargando productos...</p>
        </div>
      )}

      {error && !isLoading && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          <p>{error}</p>
        </div>
      )}

      {!isLoading && !error && (
        <ProductTable
          products={products}
          editingStockId={editingStockId}
          onEditStock={setEditingStockId}
          onRefresh={refreshProducts}
        />
      )}
    </div>
  );
}
