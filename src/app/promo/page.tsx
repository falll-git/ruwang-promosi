import type { Metadata } from "next";
import { Suspense } from "react";
import { PromotionDetails } from "@/demo/promotion-details";

export const metadata: Metadata = { title: "Detail promo" };

export default function PromotionPage() {
  return (
    <Suspense
      fallback={
        <main className="site-container saved-main" aria-busy="true">
          Memuat promo…
        </main>
      }
    >
      <PromotionDetails />
    </Suspense>
  );
}
