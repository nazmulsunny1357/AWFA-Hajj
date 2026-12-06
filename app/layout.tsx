import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AWFA Hajj Kafela",
  description: "আওফা হজ কাফেলার ওয়েবসাইট",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
