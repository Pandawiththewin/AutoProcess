import "./globals.css";
import React from "react";

export const metadata = {
  title: "AutoShopper Lite – Locus Agentic Shopper",
  description: "Type a product name; agent finds best deal in a catalog and buys via Locus."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-50">
        <main className="max-w-5xl mx-auto px-4 py-10">{children}</main>
      </body>
    </html>
  );
}
