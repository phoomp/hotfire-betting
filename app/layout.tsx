import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hotfire Bet",
  description: "Bet on whether Monolith, RUDY, or the hotfire comes out on top."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
