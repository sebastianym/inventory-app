/**
 * @jest-environment node
 */
import { GET, POST } from "../route";
import { getAll, create } from "@/lib/store";
import { validateCreateProduct } from "@/lib/validators";
import { Product } from "@/types/product";

jest.mock("@/lib/store");
jest.mock("@/lib/validators");

const mockGetAll = getAll as jest.MockedFunction<typeof getAll>;
const mockCreate = create as jest.MockedFunction<typeof create>;
const mockValidateCreateProduct = validateCreateProduct as jest.MockedFunction<
  typeof validateCreateProduct
>;

describe("GET /api/products", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("returns all products with status 200", async () => {
    const products: Product[] = [
      {
        id: "a1b2c3d4-e5f6-4a7b-8c9d-e0f1a2b3c4d5",
        name: "Widget",
        category: "Parts",
        price: 9.99,
        stock: 50,
        minStock: 10,
        createdAt: "2024-01-01T00:00:00.000Z",
      },
    ];
    mockGetAll.mockReturnValue(products);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ success: true, data: products });
  });

  it("returns empty array when no products exist", async () => {
    mockGetAll.mockReturnValue([]);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ success: true, data: [] });
  });

  it("returns 500 when an unexpected error occurs", async () => {
    mockGetAll.mockImplementation(() => {
      throw new Error("Unexpected");
    });

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({ success: false, error: "Internal server error" });
  });
});

describe("POST /api/products", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("creates a product and returns 201", async () => {
    const input = {
      name: "Widget",
      category: "Parts",
      price: 9.99,
      stock: 50,
      minStock: 10,
    };
    const created: Product = {
      id: "a1b2c3d4-e5f6-4a7b-8c9d-e0f1a2b3c4d5",
      ...input,
      createdAt: "2024-01-01T00:00:00.000Z",
    };

    mockValidateCreateProduct.mockReturnValue({ valid: true });
    mockCreate.mockReturnValue(created);

    const request = new Request("http://localhost/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toEqual({ success: true, data: created });
    expect(mockCreate).toHaveBeenCalledWith(input);
  });

  it("returns 400 for invalid JSON body", async () => {
    const request = new Request("http://localhost/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "not valid json{{{",
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual({ success: false, error: "Invalid request body" });
  });

  it("returns 400 when validation fails", async () => {
    mockValidateCreateProduct.mockReturnValue({
      valid: false,
      error: "name must not be empty",
    });

    const request = new Request("http://localhost/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "", category: "X", price: 1, stock: 0, minStock: 1 }),
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual({ success: false, error: "name must not be empty" });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns 500 when an unexpected error occurs", async () => {
    mockValidateCreateProduct.mockReturnValue({ valid: true });
    mockCreate.mockImplementation(() => {
      throw new Error("Unexpected");
    });

    const request = new Request("http://localhost/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Widget",
        category: "Parts",
        price: 9.99,
        stock: 50,
        minStock: 10,
      }),
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({ success: false, error: "Internal server error" });
  });
});
