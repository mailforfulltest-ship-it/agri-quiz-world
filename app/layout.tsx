import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agri Learning Point",
  description: "Agriculture exams ke liye bilingual courses, tests, notes aur video learning."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="hi">
      <body>{children}</body>
    </html>
  );
}
