/** Represents a product in the inventory system. */
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  minStock: number;
  createdAt: string;
}

/** Input shape for creating a new product. */
export interface CreateProductInput {
  name: string;
  category: string;
  price: number;
  stock: number;
  minStock: number;
}

/** Input shape for updating an existing product. All fields are optional. */
export interface UpdateProductInput {
  name?: string;
  category?: string;
  price?: number;
  stock?: number;
  minStock?: number;
}
