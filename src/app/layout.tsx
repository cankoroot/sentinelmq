import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "@xyflow/react/dist/style.css";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sentinelmq.cankoroot.dev"),
  title: "SentinelMQ // PostgreSQL Tabanlı Webhook Dağıtım Katmanı",
  description:
    "Harici broker gerektirmeyen, PostgreSQL FOR UPDATE SKIP LOCKED, HMAC-SHA256 imzalama, üstel geri çekilme ve Dead-Letter Queue özellikli güvenilir webhook dağıtım katmanı ve canlı mimari simülatörü.",
  openGraph: {
    title: "SentinelMQ // PostgreSQL Tabanlı Webhook Dağıtım Katmanı",
    description:
      "FOR UPDATE SKIP LOCKED, zaman damgalı HMAC-SHA256 imzalama ve üstel geri çekilme destekli endüstriyel webhook dağıtım mimarisi.",
    url: "https://sentinelmq.cankoroot.dev/",
    siteName: "SentinelMQ",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SentinelMQ // PostgreSQL Tabanlı Webhook Dağıtım Katmanı",
    description:
      "Harici broker gerektirmeyen güvenilir webhook dağıtım katmanı ve canlı SKIP LOCKED kuyruk simülatörü.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${inter.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-[#0A0A0B] font-sans text-[#F3F4F6] antialiased selection:bg-[#FF5500]/30 selection:text-[#F3F4F6]">
        {children}
      </body>
    </html>
  );
}
