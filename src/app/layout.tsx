import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zebvo | Social Media Scraper Dashboard",
  description: "Aggregating passport-related social media content.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
