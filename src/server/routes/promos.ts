// Kept for the backend phase. This module is not registered as a Next.js route.
import { listPromotionsByCity } from "@/server/catalog/list-promotions";

export const runtime = "nodejs";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const city = new URL(request.url).searchParams.get("city");

  if (!city || city.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(city)) {
    return Response.json(
      { error: "Parameter kota harus berupa slug, misalnya kota-surabaya." },
      { status: 400, headers },
    );
  }

  try {
    const data = await listPromotionsByCity(city);
    return Response.json({ data }, { headers });
  } catch (error) {
    console.error("Katalog gagal membaca PostgreSQL.", {
      type: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json(
      { error: "Katalog sedang tidak tersedia." },
      { status: 503, headers },
    );
  }
}
