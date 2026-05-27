import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FieldBrief Voice",
  description: "Voice triage for Ontario hydro and rail corridor issues."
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
