// import type { Metadata } from "next";
// import Navbar from "@/components/Navbar";
// import Footer from "@/components/Footer";
// import "./globals.css";

// export const metadata: Metadata = {
//   title: "eKYC Demo | BASIC BANK LIMITED",
//   description: "Electronic Know Your Customer demo application.",
//   icons: {
//     icon: "/basic_bank_limited_logo.svg",
//   },
// };

// export default function RootLayout({
//   children,
// }: Readonly<{
//   children: React.ReactNode;
// }>) {
//   return (
//     <html lang="en" className="">
//       <body className="flex flex-col">
//         <Navbar />

//         <main className="mt-20 flex-1 pt-2">
//           {children}
//         </main>

//         <Footer />
//       </body>
//     </html>
//   );
// }



import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { Toaster } from "sonner";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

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
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className="flex min-h-screen flex-col">

        <Toaster closeButton={true} position="top-right" richColors />

        <Navbar />

        <main className="mt-25 flex-1 bg-gray-50">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}