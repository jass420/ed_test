import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SceneProvider } from "@/components/racing/scene-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Reading Racer - EdAccelerator",
  description: "Race through reading comprehension!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased bg-[#0a0a1a] text-gray-100`}>
        <SceneProvider>{children}</SceneProvider>
      </body>
    </html>
  );
}
