import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cathode Calcination Dashboard",
  description: "SEM morphology and mock calcination decision-support MVP",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

