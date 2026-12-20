import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/bricolage-grotesque/wght.css";
import "@fontsource-variable/plus-jakarta-sans/wght.css";
import { dateInIndonesia } from "@/demo/data";
import { DemoProvider } from "@/demo/store";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Ruwang Promosi", template: "%s · Ruwang Promosi" },
  description: "Temuin promo makan, ngopi, dan ngemil di kotamu.",
  icons: { icon: { url: "/icon.png", type: "image/png", sizes: "64x64" } },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        <DemoProvider initialToday={dateInIndonesia()}>{children}</DemoProvider>
      </body>
    </html>
  );
}
