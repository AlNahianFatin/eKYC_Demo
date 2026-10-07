import type { Metadata } from "next";
import { Inter, Raleway } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { cn } from "@/lib/utils";

const ralewayHeading = Raleway({
  subsets: ["latin"],
  variable: "--font-heading",
});

export const metadata: Metadata = {
  title: "Basic Bank PLC | eKYC",
  description:
    "eKYC (Electronic Know Your Customer) customer onboarding platform to verify user account creation",
};

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        "font-sans",
        inter.variable,
        ralewayHeading.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        {/* Navbar */}
        <Toaster position="top-right" richColors />
        {children}
      </body>
      {/* Footer */}
    </html>
  );
}
