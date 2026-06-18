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

import { GET } from "../route";
import { getLowStock } from "@/lib/store";

const mockGetLowStock = getLowStock as jest.MockedFunction<typeof getLowStock>;

describe("GET /api/products/low-stock", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("returns 200 with low-stock products sorted by (stock - minStock) ascending", async () => {
    const lowStockProducts: Product[] = [
      {
        id: "aaa-111",
        name: "Product A",
        category: "Electronics",
        price: 29.99,
        stock: 2,
        minStock: 10,
        createdAt: "2024-01-01T00:00:00.000Z",
      },
      {
        id: "bbb-222",
        name: "Product B",
        category: "Food",
        price: 5.5,
        stock: 4,
        minStock: 8,
        createdAt: "2024-01-02T00:00:00.000Z",
      },
    ];

    mockGetLowStock.mockReturnValue(lowStockProducts);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ success: true, data: lowStockProducts });
  });

  it("returns 200 with an empty array when no products have low stock", async () => {
    mockGetLowStock.mockReturnValue([]);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ success: true, data: [] });
  });

  it("returns 500 when an unexpected error occurs", async () => {
    mockGetLowStock.mockImplementation(() => {
      throw new Error("Unexpected failure");
    });

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({
      success: false,
      error: "Could not retrieve low-stock products",
    });
  });
});
