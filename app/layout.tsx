import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: { default: "BizCaptain – Your Business. In Control.", template: "%s | BizCaptain" },
  description:
    "BizCaptain by TechYanshi helps small businesses establish a digital presence, manage customers, track orders, and grow – all from one dashboard.",
  keywords: ["business management", "CRM", "catalogue", "orders", "small business", "BizCaptain", "TechYanshi"],
  authors: [{ name: "TechYanshi" }],
  creator: "TechYanshi",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://bizcaptain.in"),
  openGraph: {
    title: "BizCaptain – Your Business. In Control.",
    description: "A smarter way to manage and grow your business.",
    type: "website",
    siteName: "BizCaptain",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
