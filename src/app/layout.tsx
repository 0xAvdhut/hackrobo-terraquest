import type { Metadata } from "next";
import { Inter, Share_Tech_Mono, VT323 } from "next/font/google";
import "./globals.css";

const ui = Inter({ variable: "--font-ui", subsets: ["latin"] });
const mono = Share_Tech_Mono({ variable: "--font-mono", weight: "400", subsets: ["latin"] });
const display = VT323({ variable: "--font-display", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Matrix Recon Unit",
  description: "Cinematic Matrix-themed dashboard for NeoCrawl / Project Sentinel",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${ui.variable} ${mono.variable} ${display.variable} antialiased min-h-screen bg-bg text-fg`}>
        {children}
      </body>
    </html>
  );
}
