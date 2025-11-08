import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Odd One Out Video Planner",
  description:
    "Generate engaging Odd One Out puzzle video rundowns tailored for your YouTube channel audience."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
