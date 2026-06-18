import { NextResponse } from "next/server";
import { getLowStock } from "@/lib/store";

export async function GET() {
  try {
    const products = getLowStock();
    return NextResponse.json({ success: true, data: products }, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not retrieve low-stock products" },
      { status: 500 }
    );
  }
}
