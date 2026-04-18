import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { JobProvider } from "@/lib/context";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fire Safety Report Tool",
  description: "Fire safety assessment report generator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <JobProvider>{children}</JobProvider>
      </body>
    </html>
  );
}
