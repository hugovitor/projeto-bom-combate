import type { Metadata } from "next";
import "./globals.css";
import { PROJETO_CONFIG } from "@/config/projeto";

export const metadata: Metadata = {
  title: `${PROJETO_CONFIG.nome} — Ficha de Inscrição`,
  description: `Formulário oficial de inscrição, ficha de saúde e acolhimento, termo de autorização e regulamento do ${PROJETO_CONFIG.nome} (${PROJETO_CONFIG.igreja}).`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased selection:bg-[#c81e2b]/15 selection:text-[#111111]">
        {children}
      </body>
    </html>
  );
}
