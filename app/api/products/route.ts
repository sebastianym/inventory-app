import { NextResponse } from "next/server";
import { getAll, create } from "@/lib/store";
import { validateCreateProduct } from "@/lib/validators";

/** GET /api/products — Returns all products sorted by createdAt descending. */
export async function GET() {
  try {
    const products = getAll();
    return NextResponse.json({ success: true, data: products }, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

/** POST /api/products — Creates a new product after validation. */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    const validation = validateCreateProduct(body);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    const product = create(body);
    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
