import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Site } from "./site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Keyaan Vegdani",
  description: "Portfolio of Keyaan Vegdani",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full">
        <Site>{children}</Site>
      </body>
    </html>
  );
}
