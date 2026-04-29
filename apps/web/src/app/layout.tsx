import type { Metadata } from "next";
import "./globals.css";
import { TrpcProvider } from "@/components/TrpcProvider";

export const metadata: Metadata = {
  title: "Senior SWE Exercise",
  description: "Minimal frontend for the take-home exercise",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <TrpcProvider>{children}</TrpcProvider>
      </body>
    </html>
  );
}
