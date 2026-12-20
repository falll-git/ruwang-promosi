// Kept for the backend phase. This module is not registered as a Next.js route.
export function GET() {
  return Response.json(
    { status: "ok" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
