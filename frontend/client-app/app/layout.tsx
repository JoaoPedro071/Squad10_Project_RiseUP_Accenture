import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Fonte da marca. Expõe --font-graphik, usada por font-sans (globals.css).
// O mesmo bloco está no dashboard (frontend/dashboard/app/layout.tsx).
const graphik = localFont({
  src: [
    { path: "./fonts/Graphik-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/Graphik-Medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/Graphik-Semibold.ttf", weight: "600", style: "normal" },
  ],
  display: "swap",
  fallback: ["Arial", "Helvetica", "sans-serif"],
  variable: "--font-graphik",
});

export const metadata: Metadata = {
  title: "Experience Manager · Tela",
  description: "Player das telas do Innovation Center Accenture",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${graphik.variable} h-full antialiased`}>
      <body className="h-screen overflow-hidden">{children}</body>
    </html>
  );
}
