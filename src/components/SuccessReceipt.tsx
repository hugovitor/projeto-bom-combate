"use client";

import React from "react";
import {
  CheckCircle2,
  Printer,
  RotateCcw,
  ShieldAlert,
  HeartHandshake,
  FileSpreadsheet,
  Info,
} from "lucide-react";
import { PROJETO_CONFIG } from "@/config/projeto";
import type { RegistroInscricao } from "@/lib/registro";
import { FichaImpressaoA4 } from "@/components/FichaImpressaoA4";

export interface InscricaoReceiptData {
  protocolo: string;
  dataHora: string;
  nomeAluno: string;
  idade: number;
  tipoInscricao: "Maior de idade" | "Menor de idade";
  turma: string;
  nomeResponsavel?: string;
  alertaClinico: boolean;
  necessitaAcolhimento: boolean;
  autorizacaoImagem: string;
  modoDestino: "google_sheets" | "local_dev";
  registro: RegistroInscricao;
}

interface SuccessReceiptProps {
  receipt: InscricaoReceiptData;
  onNovaInscricao: () => void;
}

export function SuccessReceipt({
  receipt,
  onNovaInscricao,
}: SuccessReceiptProps) {
  return (
    <>
      <div className="no-print rounded-2xl border border-[#e2e2df] bg-white shadow-sm overflow-hidden">
      {/* Faixa superior de confirmação */}
      <div className="bg-[#111111] px-6 py-8 text-white sm:px-8">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Inscrição registrada
              </p>
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                Bem-vindo(a) ao {PROJETO_CONFIG.nomeCurto}!
              </h2>
            </div>
          </div>

          <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-left sm:text-right">
            <p className="text-[11px] uppercase tracking-wider text-white/65">
              Protocolo
            </p>
            <p className="font-mono text-base font-bold tracking-wide text-white">
              {receipt.protocolo}
            </p>
          </div>
        </div>
      </div>

      {/* Corpo do comprovante */}
      <div className="p-6 sm:p-8 space-y-6">
        {receipt.modoDestino === "google_sheets" ? (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
            <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <p className="font-semibold">
                Dados salvos na planilha oficial do projeto
              </p>
              <p className="mt-0.5 text-xs text-emerald-800">
                A coordenação da {PROJETO_CONFIG.igreja} já recebeu a ficha e
                entrará em contato pelo WhatsApp informado para confirmar a vaga
                e os horários de treino.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 no-print">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">
                Modo de teste local ativo (Planilha Google ainda não conectada)
              </p>
              <p className="mt-0.5 text-xs text-amber-900 leading-relaxed">
                A inscrição foi validada e salva localmente em{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                  data/inscricoes-local.json
                </code>
                . Para enviar direto para a Planilha do Google, configure{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                  GOOGLE_SHEETS_WEBHOOK_URL
                </code>{" "}
                no arquivo <code className="font-mono">.env.local</code>{" "}
                seguindo o <code className="font-mono">README.md</code>.
              </p>
            </div>
          </div>
        )}

        {/* Resumo dos dados */}
        <div className="rounded-xl border border-[#e2e2df] bg-[#fafaf8] p-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#5c636e]">
            Resumo da Ficha
          </h3>
          <dl className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 text-sm">
            <div>
              <dt className="text-xs text-[#5c636e]">Aluno(a)</dt>
              <dd className="font-semibold text-[#111111]">
                {receipt.nomeAluno}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5c636e]">Idade / Categoria</dt>
              <dd className="font-semibold text-[#111111]">
                {receipt.idade} anos • {receipt.tipoInscricao}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5c636e]">Turma indicada</dt>
              <dd className="font-semibold text-[#111111]">{receipt.turma}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5c636e]">Data e hora</dt>
              <dd className="font-semibold text-[#111111]">
                {receipt.dataHora} ({PROJETO_CONFIG.cidade})
              </dd>
            </div>
            {receipt.nomeResponsavel && (
              <div>
                <dt className="text-xs text-[#5c636e]">Responsável legal</dt>
                <dd className="font-semibold text-[#111111]">
                  {receipt.nomeResponsavel}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-[#5c636e]">Autorização de imagem</dt>
              <dd className="font-semibold text-[#111111]">
                {receipt.autorizacaoImagem}
              </dd>
            </div>
          </dl>
        </div>

        {/* Avisos específicos de saúde/acolhimento */}
        {receipt.alertaClinico && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#c81e2b]" />
            <div>
              <p className="font-semibold">
                Observação de saúde registrada para a equipe
              </p>
              <p className="mt-0.5 text-xs text-amber-900 leading-relaxed">
                Como você sinalizou uma condição de saúde, uso de medicamento ou
                histórico clínico, recomendamos levar um atestado médico de
                aptidão para atividade física no primeiro dia ou conversar com o
                professor antes da aula.
              </p>
            </div>
          </div>
        )}

        {receipt.necessitaAcolhimento && (
          <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-950">
            <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-sky-700" />
            <div>
              <p className="font-semibold">
                Orientações de acolhimento registradas
              </p>
              <p className="mt-0.5 text-xs text-sky-900 leading-relaxed">
                Nossa equipe terá acesso confidencial às informações de apoio e
                sensibilidade para receber o aluno com respeito, segurança e
                cuidado no tatame.
              </p>
            </div>
          </div>
        )}

        {/* Próximos passos */}
        <div className="rounded-xl border border-[#e2e2df] p-5 space-y-2.5">
          <h3 className="text-sm font-bold text-[#111111]">
            Orientações para a primeira aula
          </h3>
          <ul className="space-y-1.5 text-xs text-[#5c636e] list-disc pl-4 leading-relaxed">
            <li>
              Aguarde a confirmação da vaga e do horário pela coordenação do{" "}
              <strong className="text-[#111111]">{PROJETO_CONFIG.nome}</strong>{" "}
              ({PROJETO_CONFIG.igreja}).
            </li>
            <li>
              Venha com roupas limpas e confortáveis (sem zíperes, botões ou
              acessórios metálicos) caso ainda não possua kimono.
            </li>
            <li>
              Traga garrafa de água individual e chegue com 10 minutos de
              antecedência.
            </li>
          </ul>
        </div>

        {/* Ações */}
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-between no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#111111] bg-white px-5 py-3 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#f4f4f2] cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Imprimir Ficha Completa (A4)
          </button>

          <button
            type="button"
            onClick={onNovaInscricao}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111111] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2a2a2a] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Fazer nova inscrição
          </button>
        </div>
      </div>
    </div>

      {/* Versão oficial A4 usada automaticamente ao imprimir/salvar PDF */}
      <div className="hidden print:block">
        <FichaImpressaoA4 registro={receipt.registro} />
      </div>
    </>
  );
}
