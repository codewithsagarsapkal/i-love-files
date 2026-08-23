import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { LimitProvider } from "../components/LimitProvider"; // Yeh line add ki

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "I Love Files - High Speed Image & PDF Tools",
  description: "Fast, private and modern image compressor, converter, and PDF tools in browser.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <body suppressHydrationWarning className="min-h-screen flex flex-col justify-between antialiased">
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
        
        {/* Poori website ko LimitProvider se wrap kiya */}
        <LimitProvider>
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer />
        </LimitProvider>

      </body>
    </html>
  );
}