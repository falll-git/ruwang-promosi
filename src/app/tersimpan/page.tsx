import type { Metadata } from "next";
import { SavedCatalogue } from "@/demo/catalogue";

export const metadata: Metadata = { title: "Promo tersimpan" };

export default function SavedPage() {
  return <SavedCatalogue />;
}
