import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/navbar";
import AppMain from "@/components/AppMain";
import { currentUser } from "@/services/session";

// Fonte da marca. Expõe --font-graphik, usada por font-sans (globals.css).
// O mesmo bloco está no player (frontend/client-app/app/layout.tsx).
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
  title: "Experience Manager",
  description: "Gerenciamento das telas do Innovation Center Accenture",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await currentUser();

  return (
    <html
      lang="pt-BR"
      className={`${graphik.variable} h-full antialiased`}
    >
      <body className="flex h-full flex-col">
        <Navbar user={user} />
        <AppMain>{children}</AppMain>
      </body>
    </html>
  );
}