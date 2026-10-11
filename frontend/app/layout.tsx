import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "eKYC Demo | BASIC BANK LIMITED",
  description: "Electronic Know Your Customer demo application.",
  icons: {
    icon: "/basic_bank_limited_logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="flex min-h-screen flex-col">
        <Navbar />

        <main className=" mt-20 flex-1 pt-20">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}