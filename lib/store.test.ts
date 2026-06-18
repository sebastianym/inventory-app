import { getAll, getById, create, update, remove, getLowStock, clear } from "@/lib/store";
import { CreateProductInput, UpdateProductInput } from "@/types/product";

beforeEach(() => {
  clear();
});

describe("store - create", () => {
  it("creates a product with a UUID and ISO timestamp", () => {
    const input: CreateProductInput = {
      name: "Widget",
      category: "Parts",
      price: 9.99,
      stock: 50,
      minStock: 10,
    };

    const product = create(input);

    expect(product.id).toBeDefined();
    expect(product.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
    );
    expect(product.name).toBe("Widget");
    expect(product.category).toBe("Parts");
    expect(product.price).toBe(9.99);
    expect(product.stock).toBe(50);
    expect(product.minStock).toBe(10);
    expect(new Date(product.createdAt).toISOString()).toBe(product.createdAt);
  });
});

describe("store - getAll", () => {
  it("returns all products sorted by createdAt descending", async () => {
    const first = create({ name: "A", category: "Cat", price: 1, stock: 1, minStock: 1 });
    // Small delay to ensure different timestamps
    await new Promise((r) => setTimeout(r, 10));
    const second = create({ name: "B", category: "Cat", price: 2, stock: 2, minStock: 2 });

    const all = getAll();

    expect(all).toHaveLength(2);
    expect(all[0].id).toBe(second.id);
    expect(all[1].id).toBe(first.id);
  });

  it("returns empty array when store is empty", () => {
    expect(getAll()).toEqual([]);
  });
});

describe("store - getById", () => {
  it("returns the product when it exists", () => {
    const product = create({ name: "X", category: "Y", price: 5, stock: 3, minStock: 1 });
    expect(getById(product.id)).toEqual(product);
  });

  it("returns undefined for non-existent ID", () => {
    expect(getById("non-existent-id")).toBeUndefined();
  });
});

describe("store - update", () => {
  it("updates fields while preserving id and createdAt", () => {
    const product = create({ name: "Old", category: "Cat", price: 10, stock: 5, minStock: 2 });
    const input: UpdateProductInput = { name: "New", price: 20 };

    const updated = update(product.id, input);

    expect(updated).toBeDefined();
    expect(updated!.id).toBe(product.id);
    expect(updated!.createdAt).toBe(product.createdAt);
    expect(updated!.name).toBe("New");
    expect(updated!.price).toBe(20);
    expect(updated!.stock).toBe(5); // unchanged
  });

  it("returns undefined for non-existent ID", () => {
    expect(update("fake-id", { name: "X" })).toBeUndefined();
  });
});

describe("store - remove", () => {
  it("removes and returns the product", () => {
    const product = create({ name: "ToDelete", category: "Cat", price: 1, stock: 1, minStock: 1 });
    const removed = remove(product.id);

    expect(removed).toEqual(product);
    expect(getById(product.id)).toBeUndefined();
  });

  it("returns undefined for non-existent ID", () => {
    expect(remove("no-such-id")).toBeUndefined();
  });
});

describe("store - getLowStock", () => {
  it("returns products where stock < minStock sorted by deficit ascending", () => {
    // stock - minStock: 2 - 10 = -8
    create({ name: "Critical", category: "Cat", price: 1, stock: 2, minStock: 10 });
    // stock - minStock: 4 - 5 = -1
    create({ name: "Low", category: "Cat", price: 1, stock: 4, minStock: 5 });
    // stock - minStock: 20 - 5 = 15 (not low stock)
    create({ name: "OK", category: "Cat", price: 1, stock: 20, minStock: 5 });

    const lowStock = getLowStock();

    expect(lowStock).toHaveLength(2);
    expect(lowStock[0].name).toBe("Critical"); // -8 comes first
    expect(lowStock[1].name).toBe("Low");      // -1 comes second
  });

  it("returns empty array when no products are low on stock", () => {
    create({ name: "Full", category: "Cat", price: 1, stock: 50, minStock: 5 });
    expect(getLowStock()).toEqual([]);
  });
});

describe("store - clear", () => {
  it("removes all products from the store", () => {
    create({ name: "A", category: "Cat", price: 1, stock: 1, minStock: 1 });
    create({ name: "B", category: "Cat", price: 1, stock: 1, minStock: 1 });

    clear();

    expect(getAll()).toEqual([]);
  });
});
