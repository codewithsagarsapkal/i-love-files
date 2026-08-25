import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { LimitProvider } from "../components/LimitProvider";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const viewport: Viewport = {
  themeColor: "#060911",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ilovefiles.in"),
  title: {
    default: "ILoveFiles - Fast, Private & Free Online Image & PDF Tools",
    template: "%s - ILoveFiles",
  },
  description:
    "Convert, compress, merge, split, and edit PDF & image files directly in your browser. 100% secure, ultra-fast client-side processing without uploading files to servers.",
  keywords: [
    "I Love Files",
    "ilovefiles",
    "PDF converter online",
    "compress PDF free",
    "merge PDF files",
    "image format converter",
    "HEIC to JPG",
    "compress image online",
    "free online PDF tools",
    "secure browser file processing",
  ],
  authors: [{ name: "Techno Sagar", url: "https://technosagar.in/" }],
  creator: "Techno Sagar",
  publisher: "I Love Files",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "08loZJ_ToNV1V0lO0GZ97JYpbgFmrq5A8MbaShH5Yp4",
  },
  other: {
    "google-adsense-account": "ca-pub-9634982923123722",
  },
  openGraph: {
    title: "I Love Files - High Speed Image & PDF Tools",
    description:
      "Fast, private and modern image compressor, converter, and PDF tools in your browser.",
    url: "https://ilovefiles.in",
    siteName: "I Love Files",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "I Love Files - Free Online PDF & Image Tools Preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "I Love Files - Fast, Private Image & PDF Tools",
    description:
      "Convert, compress, and edit files instantly in your browser with 100% privacy.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen flex flex-col justify-between antialiased bg-[#060911] text-gray-100">
        {/* Google Analytics Scripts */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-M8MCRQVFDK"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-M8MCRQVFDK');
          `}
        </Script>

        {/* Google AdSense Script */}
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9634982923123722"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />

        {/* Razorpay Script */}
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