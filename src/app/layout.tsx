import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Мои курсы | college",
  description: "Digital College Moodle course overview clone",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
