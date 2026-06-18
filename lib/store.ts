import { Product, CreateProductInput, UpdateProductInput } from "@/types/product";

/** In-memory product store — single source of truth for all inventory data. */
const store: Map<string, Product> = new Map();

/** Returns all products sorted by createdAt descending (most recent first). */
export function getAll(): Product[] {
  return Array.from(store.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/** Returns a product by ID, or undefined if not found. */
export function getById(id: string): Product | undefined {
  return store.get(id);
}

/** Creates a new product with a generated UUID and ISO 8601 timestamp. */
export function create(input: CreateProductInput): Product {
  const product: Product = {
    id: crypto.randomUUID(),
    name: input.name,
    category: input.category,
    price: input.price,
    stock: input.stock,
    minStock: input.minStock,
    createdAt: new Date().toISOString(),
  };
  store.set(product.id, product);
  return product;
}

/** Updates an existing product by merging partial input. Preserves id and createdAt. */
export function update(id: string, input: UpdateProductInput): Product | undefined {
  const existing = store.get(id);
  if (!existing) return undefined;

  const updated: Product = {
    ...existing,
    ...input,
    id: existing.id,
    createdAt: existing.createdAt,
  };
  store.set(id, updated);
  return updated;
}

/** Removes a product by ID. Returns the deleted product or undefined if not found. */
export function remove(id: string): Product | undefined {
  const existing = store.get(id);
  if (!existing) return undefined;
  store.delete(id);
  return existing;
}

/** Returns products where stock < minStock, sorted by (stock - minStock) ascending. */
export function getLowStock(): Product[] {
  return Array.from(store.values())
    .filter((p) => p.stock < p.minStock)
    .sort((a, b) => (a.stock - a.minStock) - (b.stock - b.minStock));
}

/** Clears all entries from the store. Used for testing. */
export function clear(): void {
  store.clear();
}
