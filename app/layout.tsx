import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Générateur d'Emploi du Temps — Min-Conflits",
  description:
    "Visualisation de l'algorithme Min-Conflits pour la génération d'emplois du temps. UF-ENI — Aide à la décision & Optimisation multi-critère.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className={`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}
