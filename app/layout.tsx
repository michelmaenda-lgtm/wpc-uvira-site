import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Way of Peace Charity (WPC) - Uvira",
  description: "Site officiel de The Way of Peace Charity à Uvira, Sud-Kivu, RDC.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
