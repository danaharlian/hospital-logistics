import { Geist, Geist_Mono } from "next/font/google";

import "@workspace/ui/globals.css";
import { Metadata } from "next";
import { Providers } from "@/components/providers";
import { siteConfig } from "@/config";

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: siteConfig.site.title,
  description: siteConfig.site.description,
  authors: {
    name: siteConfig.profile.name,
    url: siteConfig.site.url,
  },
  creator: "Dana Harliansyah",
  icons: {
    shortcut: `${siteConfig.site.url}/favicon.ico`,
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${fontSans.variable} ${fontMono.variable} font-sans antialiased `}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
