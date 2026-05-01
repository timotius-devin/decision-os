import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Decision OS",
  description: "Make better decisions under uncertainty with AI-powered analysis",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background antialiased">
        {children}
      </body>
    </html>
  );
}
