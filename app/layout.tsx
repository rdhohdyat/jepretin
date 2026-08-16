import type { Metadata } from "next";
import { Fredoka } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "nextbooth - Retro Photo Booth Online",
  description: "Ambil foto strip retro vintage 100% gratis secara online tanpa watermark.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${fredoka.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FFFDF9] text-[#2D2A26] font-sans selection:bg-[#FFD23F] selection:text-[#2D2A26]">
        {children}
      </body>
    </html>
  );
}

