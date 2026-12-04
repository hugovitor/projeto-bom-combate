import type { Metadata } from "next";
import Image from "next/image";
import { PROJETO_CONFIG } from "@/config/projeto";
import { PainelFichas } from "@/components/PainelFichas";

export const metadata: Metadata = {
  title: `Arquivo Físico e Impressão — ${PROJETO_CONFIG.nome}`,
  description: `Área restrita à equipe do ${PROJETO_CONFIG.nome} para consultar e imprimir fichas de inscrição em formato A4.`,
};

export default function FichasPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Faixa institucional */}
      <div className="no-print flex h-2 w-full">
        <div className="w-[24%] bg-[#c81e2b]" />
        <div className="w-[76%] bg-[#111111]" />
      </div>

      {/* Cabeçalho */}
      <header className="no-print border-b border-[#e2e2df] bg-white">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-[#e2e2df] bg-white p-1">
                <Image
                  src="/logo-bom-combate.jpg"
                  alt={PROJETO_CONFIG.nome}
                  fill
                  className="object-contain p-0.5"
                />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#c81e2b]">
                  Área da Coordenação • {PROJETO_CONFIG.igreja}
                </p>
                <h1 className="text-xl font-extrabold text-[#111111] sm:text-2xl">
                  Fichas de Inscrição — Impressão para Arquivo Físico
                </h1>
              </div>
            </div>

            <span className="hidden sm:inline-flex rounded-full bg-[#111111] px-3 py-1 text-xs font-bold text-white">
              {PROJETO_CONFIG.versiculo}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8 print:max-w-none print:p-0">
        <PainelFichas />
      </main>
    </div>
  );
}
