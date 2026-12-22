import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Theo Heron", template: "%s | Theo Heron" },
  description: "Battery research and technical projects by Theo Heron.",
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
