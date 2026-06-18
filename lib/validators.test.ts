import {
  validateCreateProduct,
  validateUpdateProduct,
  isValidUUID,
  ValidationResult,
} from "@/lib/validators";

describe("validateCreateProduct", () => {
  const validInput = {
    name: "Widget",
    category: "Electronics",
    price: 19.99,
    stock: 100,
    minStock: 10,
  };

  it("returns valid for correct input", () => {
    const result = validateCreateProduct(validInput);
    expect(result).toEqual({ valid: true });
  });

  it("returns error when body is null", () => {
    const result = validateCreateProduct(null);
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it("returns error when body is not an object", () => {
    const result = validateCreateProduct("string");
    expect(result.valid).toBe(false);
  });

  // Name validation
  it("returns error when name is missing", () => {
    const { name, ...input } = validInput;
    const result = validateCreateProduct(input);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("name");
  });

  it("returns error when name is empty string", () => {
    const result = validateCreateProduct({ ...validInput, name: "   " });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("name");
  });

  it("returns error when name exceeds 100 chars", () => {
    const result = validateCreateProduct({ ...validInput, name: "a".repeat(101) });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("name");
  });

  it("returns error when name is not a string", () => {
    const result = validateCreateProduct({ ...validInput, name: 123 });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("name");
  });

  // Category validation
  it("returns error when category is missing", () => {
    const { category, ...input } = validInput;
    const result = validateCreateProduct(input);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("category");
  });

  it("returns error when category exceeds 50 chars", () => {
    const result = validateCreateProduct({ ...validInput, category: "a".repeat(51) });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("category");
  });

  // Price validation
  it("returns error when price is missing", () => {
    const { price, ...input } = validInput;
    const result = validateCreateProduct(input);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("price");
  });

  it("returns error when price is 0", () => {
    const result = validateCreateProduct({ ...validInput, price: 0 });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("price");
  });

  it("returns error when price is negative", () => {
    const result = validateCreateProduct({ ...validInput, price: -1 });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("price");
  });

  it("returns error when price exceeds 99999999", () => {
    const result = validateCreateProduct({ ...validInput, price: 100000000 });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("price");
  });

  // Stock validation
  it("returns error when stock is missing", () => {
    const { stock, ...input } = validInput;
    const result = validateCreateProduct(input);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("stock");
  });

  it("returns error when stock is negative", () => {
    const result = validateCreateProduct({ ...validInput, stock: -1 });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("stock");
  });

  it("accepts stock of 0", () => {
    const result = validateCreateProduct({ ...validInput, stock: 0 });
    expect(result.valid).toBe(true);
  });

  // minStock validation
  it("returns error when minStock is missing", () => {
    const { minStock, ...input } = validInput;
    const result = validateCreateProduct(input);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("minStock");
  });

  it("returns error when minStock is 0", () => {
    const result = validateCreateProduct({ ...validInput, minStock: 0 });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("minStock");
  });

  it("returns error when minStock exceeds 99999999", () => {
    const result = validateCreateProduct({ ...validInput, minStock: 100000000 });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("minStock");
  });
});

describe("validateUpdateProduct", () => {
  it("returns valid for empty object (no fields provided)", () => {
    const result = validateUpdateProduct({});
    expect(result).toEqual({ valid: true });
  });

  it("returns valid when only name is provided and valid", () => {
    const result = validateUpdateProduct({ name: "New Name" });
    expect(result).toEqual({ valid: true });
  });

  it("returns error when provided name is empty", () => {
    const result = validateUpdateProduct({ name: "" });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("name");
  });

  it("returns error when provided price is 0", () => {
    const result = validateUpdateProduct({ price: 0 });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("price");
  });

  it("returns valid for valid partial update", () => {
    const result = validateUpdateProduct({ price: 25.5, stock: 50 });
    expect(result).toEqual({ valid: true });
  });

  it("returns error when body is null", () => {
    const result = validateUpdateProduct(null);
    expect(result.valid).toBe(false);
  });

  it("returns error when stock is negative", () => {
    const result = validateUpdateProduct({ stock: -5 });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("stock");
  });

  it("accepts stock of 0", () => {
    const result = validateUpdateProduct({ stock: 0 });
    expect(result.valid).toBe(true);
  });
});

describe("isValidUUID", () => {
  it("returns true for a valid UUID v4", () => {
    expect(isValidUUID("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
  });

  it("returns true for another valid UUID v4", () => {
    expect(isValidUUID("6ba7b810-9dad-41d8-80b4-00c04fd430c8")).toBe(true);
  });

  it("returns false for empty string", () => {
    expect(isValidUUID("")).toBe(false);
  });

  it("returns false for non-UUID string", () => {
    expect(isValidUUID("not-a-uuid")).toBe(false);
  });

  it("returns false for UUID v1 format (wrong version digit)", () => {
    expect(isValidUUID("550e8400-e29b-11d4-a716-446655440000")).toBe(false);
  });

  it("returns false for invalid variant digit", () => {
    // 'c' is not in [89ab]
    expect(isValidUUID("550e8400-e29b-41d4-c716-446655440000")).toBe(false);
  });

  it("returns false for UUID with wrong length", () => {
    expect(isValidUUID("550e8400-e29b-41d4-a716-44665544000")).toBe(false);
  });
});
