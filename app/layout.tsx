import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MILKLOVE ARCHIVE",
  description: "A fan-made digital archive for Milk Pansa, Love Pattranite and MuvMuv."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant"><body>{children}</body></html>;
}
