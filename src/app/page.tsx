import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Church, HeartHandshake, Printer } from "lucide-react";
import { PROJETO_CONFIG } from "@/config/projeto";
import { InscricaoForm } from "@/components/InscricaoForm";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Faixa institucional vermelha e preta (idêntica ao Caderno de Fichas) */}
      <div className="no-print flex h-2 w-full">
        <div className="w-[24%] bg-[#c81e2b]" />
        <div className="w-[76%] bg-[#111111]" />
      </div>

      {/* Cabeçalho */}
      <header className="no-print border-b border-[#e2e2df] bg-white">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[#e2e2df] bg-white p-1.5 shadow-xs sm:h-24 sm:w-28">
                <Image
                  src="/logo-bom-combate.jpg"
                  alt={`Logo ${PROJETO_CONFIG.nome}`}
                  fill
                  className="object-contain p-1"
                  priority
                />
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#c81e2b]">
                  Caderno de Fichas Digital • {PROJETO_CONFIG.igreja}
                </p>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#111111] sm:text-3xl">
                  {PROJETO_CONFIG.nome}
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[#5c636e]">
                  Inscrição Oficial • Saúde e Acolhimento • Termo de Autorização
                </p>
              </div>
            </div>

            <div className="hidden sm:flex flex-col items-end text-right">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-3 py-1 text-xs font-bold text-white">
                {PROJETO_CONFIG.versiculo}
              </span>
              <span className="mt-1.5 text-xs text-[#5c636e]">
                {PROJETO_CONFIG.cidade}
              </span>
            </div>
          </div>

          {/* Selos informativos */}
          <div className="mt-5 flex flex-wrap gap-2 pt-4 border-t border-[#f0f0ec] text-xs text-[#5c636e]">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f6f6f4] px-3 py-1.5 font-medium text-[#111111]">
              <Church className="h-3.5 w-3.5 text-[#c81e2b]" />
              Projeto social da igreja ({PROJETO_CONFIG.igreja})
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f6f6f4] px-3 py-1.5 font-medium text-[#111111]">
              <HeartHandshake className="h-3.5 w-3.5 text-[#c81e2b]" />
              Maiores e menores de idade
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f6f6f4] px-3 py-1.5 font-medium text-[#111111]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#c81e2b]" />
              Dados de saúde confidenciais
            </span>
          </div>
        </div>
      </header>

      {/* Conteúdo principal */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-8 print:max-w-none print:p-0">
        <InscricaoForm />
      </main>

      {/* Rodapé institucional (espelhando o PDF) */}
      <footer className="no-print mt-8 border-t border-[#e2e2df] bg-white">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#5c636e]">
              {PROJETO_CONFIG.rodapeInstitucional}
            </p>
            <Link
              href="/fichas"
              className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#d4d4d0] bg-[#fafaf8] px-3 py-1.5 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]"
            >
              <Printer className="h-3.5 w-3.5 text-[#c81e2b]" />
              Área da Equipe • Imprimir Fichas
            </Link>
          </div>
          <div className="mt-3 flex flex-col gap-1 border-t border-[#f0f0ec] pt-3 text-[11px] font-semibold tracking-wide text-[#5c636e] sm:flex-row sm:items-center sm:justify-between">
            <span>
              BOM COMBATE • {PROJETO_CONFIG.igreja.toUpperCase()} |{" "}
              {PROJETO_CONFIG.versiculo}
            </span>
            <span className="text-[#c81e2b]">{PROJETO_CONFIG.cidade}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
