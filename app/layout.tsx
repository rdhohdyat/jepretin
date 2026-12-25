import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/caveat/latin-700.css";
import "lenis/dist/lenis.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jepretin | Photobooth Online",
  description:
    "Bikin strip foto di Jepretin. Pakai kamera atau foto dari galeri, pilih filter dan bingkai, lalu unduh hasilnya sebagai PNG.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
