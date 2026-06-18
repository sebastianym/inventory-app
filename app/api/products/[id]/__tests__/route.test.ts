/**
 * @jest-environment node
 */
import { Product } from "@/types/product";

// Mock next/server before importing route
jest.mock("next/server", () => ({
  NextResponse: {
    json: (body: unknown, init?: { status?: number }) => ({
      status: init?.status ?? 200,
      json: async () => body,
    }),
  },
}));

jest.mock("@/lib/store");
jest.mock("@/lib/validators");

import { GET, PUT, DELETE } from "../route";
import { getById, update, remove } from "@/lib/store";
import { validateUpdateProduct, isValidUUID } from "@/lib/validators";

const mockGetById = getById as jest.MockedFunction<typeof getById>;
const mockUpdate = update as jest.MockedFunction<typeof update>;
const mockRemove = remove as jest.MockedFunction<typeof remove>;
const mockValidateUpdateProduct = validateUpdateProduct as jest.MockedFunction<
  typeof validateUpdateProduct
>;
const mockIsValidUUID = isValidUUID as jest.MockedFunction<typeof isValidUUID>;

const VALID_ID = "a1b2c3d4-e5f6-4a7b-8c9d-e0f1a2b3c4d5";

const sampleProduct: Product = {
  id: VALID_ID,
  name: "Widget",
  category: "Parts",
  price: 9.99,
  stock: 50,
  minStock: 10,
  createdAt: "2024-01-01T00:00:00.000Z",
};

function makeParams(id: string): { params: Promise<{ id: string }> } {
  return { params: Promise.resolve({ id }) };
}

describe("GET /api/products/[id]", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("returns the product with status 200 when found", async () => {
    mockIsValidUUID.mockReturnValue(true);
    mockGetById.mockReturnValue(sampleProduct);

    const request = new Request(`http://localhost/api/products/${VALID_ID}`);
    const response = await GET(request, makeParams(VALID_ID));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ success: true, data: sampleProduct });
    expect(mockGetById).toHaveBeenCalledWith(VALID_ID);
  });

  it("returns 400 for invalid UUID format", async () => {
    mockIsValidUUID.mockReturnValue(false);

    const request = new Request("http://localhost/api/products/not-a-uuid");
    const response = await GET(request, makeParams("not-a-uuid"));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual({ success: false, error: "Invalid id format" });
    expect(mockGetById).not.toHaveBeenCalled();
  });

  it("returns 404 when product is not found", async () => {
    mockIsValidUUID.mockReturnValue(true);
    mockGetById.mockReturnValue(undefined);

    const request = new Request(`http://localhost/api/products/${VALID_ID}`);
    const response = await GET(request, makeParams(VALID_ID));
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body).toEqual({ success: false, error: "Product not found" });
  });

  it("returns 500 when an unexpected error occurs", async () => {
    mockIsValidUUID.mockReturnValue(true);
    mockGetById.mockImplementation(() => {
      throw new Error("Unexpected");
    });

    const request = new Request(`http://localhost/api/products/${VALID_ID}`);
    const response = await GET(request, makeParams(VALID_ID));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({ success: false, error: "Internal server error" });
  });
});

describe("PUT /api/products/[id]", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("updates a product and returns 200", async () => {
    const updateInput = { name: "Updated Widget", price: 19.99 };
    const updatedProduct: Product = { ...sampleProduct, ...updateInput };

    mockIsValidUUID.mockReturnValue(true);
    mockValidateUpdateProduct.mockReturnValue({ valid: true });
    mockUpdate.mockReturnValue(updatedProduct);

    const request = new Request(`http://localhost/api/products/${VALID_ID}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updateInput),
    });

    const response = await PUT(request, makeParams(VALID_ID));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ success: true, data: updatedProduct });
    expect(mockUpdate).toHaveBeenCalledWith(VALID_ID, updateInput);
  });

  it("strips id and createdAt from the update body", async () => {
    const bodyWithImmutable = {
      id: "injected-id",
      createdAt: "2099-01-01T00:00:00.000Z",
      name: "Updated Widget",
    };

    mockIsValidUUID.mockReturnValue(true);
    mockValidateUpdateProduct.mockReturnValue({ valid: true });
    mockUpdate.mockReturnValue({ ...sampleProduct, name: "Updated Widget" });

    const request = new Request(`http://localhost/api/products/${VALID_ID}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bodyWithImmutable),
    });

    await PUT(request, makeParams(VALID_ID));

    // Ensure id and createdAt were stripped
    expect(mockUpdate).toHaveBeenCalledWith(VALID_ID, { name: "Updated Widget" });
  });

  it("returns 400 for invalid UUID format", async () => {
    mockIsValidUUID.mockReturnValue(false);

    const request = new Request("http://localhost/api/products/bad-id", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "X" }),
    });

    const response = await PUT(request, makeParams("bad-id"));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual({ success: false, error: "Invalid id format" });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("returns 400 for invalid JSON body", async () => {
    mockIsValidUUID.mockReturnValue(true);

    const request = new Request(`http://localhost/api/products/${VALID_ID}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: "not valid json{{{",
    });

    const response = await PUT(request, makeParams(VALID_ID));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual({ success: false, error: "Invalid request body" });
  });

  it("returns 400 when validation fails", async () => {
    mockIsValidUUID.mockReturnValue(true);
    mockValidateUpdateProduct.mockReturnValue({
      valid: false,
      error: "price must be greater than 0",
    });

    const request = new Request(`http://localhost/api/products/${VALID_ID}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: -5 }),
    });

    const response = await PUT(request, makeParams(VALID_ID));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual({ success: false, error: "price must be greater than 0" });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("returns 404 when product is not found", async () => {
    mockIsValidUUID.mockReturnValue(true);
    mockValidateUpdateProduct.mockReturnValue({ valid: true });
    mockUpdate.mockReturnValue(undefined);

    const request = new Request(`http://localhost/api/products/${VALID_ID}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Ghost" }),
    });

    const response = await PUT(request, makeParams(VALID_ID));
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body).toEqual({ success: false, error: "Product not found" });
  });

  it("returns 500 when an unexpected error occurs", async () => {
    mockIsValidUUID.mockReturnValue(true);
    mockValidateUpdateProduct.mockReturnValue({ valid: true });
    mockUpdate.mockImplementation(() => {
      throw new Error("Unexpected");
    });

    const request = new Request(`http://localhost/api/products/${VALID_ID}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Boom" }),
    });

    const response = await PUT(request, makeParams(VALID_ID));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({ success: false, error: "Internal server error" });
  });
});

describe("DELETE /api/products/[id]", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("deletes a product and returns 200", async () => {
    mockIsValidUUID.mockReturnValue(true);
    mockRemove.mockReturnValue(sampleProduct);

    const request = new Request(`http://localhost/api/products/${VALID_ID}`, {
      method: "DELETE",
    });

    const response = await DELETE(request, makeParams(VALID_ID));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ success: true, data: sampleProduct });
    expect(mockRemove).toHaveBeenCalledWith(VALID_ID);
  });

  it("returns 400 for invalid UUID format", async () => {
    mockIsValidUUID.mockReturnValue(false);

    const request = new Request("http://localhost/api/products/invalid", {
      method: "DELETE",
    });

    const response = await DELETE(request, makeParams("invalid"));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual({ success: false, error: "Invalid id format" });
    expect(mockRemove).not.toHaveBeenCalled();
  });

  it("returns 404 when product is not found", async () => {
    mockIsValidUUID.mockReturnValue(true);
    mockRemove.mockReturnValue(undefined);

    const request = new Request(`http://localhost/api/products/${VALID_ID}`, {
      method: "DELETE",
    });

    const response = await DELETE(request, makeParams(VALID_ID));
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body).toEqual({ success: false, error: "Product not found" });
  });

  it("returns 500 when an unexpected error occurs", async () => {
    mockIsValidUUID.mockReturnValue(true);
    mockRemove.mockImplementation(() => {
      throw new Error("Unexpected");
    });

    const request = new Request(`http://localhost/api/products/${VALID_ID}`, {
      method: "DELETE",
    });

    const response = await DELETE(request, makeParams(VALID_ID));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({ success: false, error: "Internal server error" });
  });
});
