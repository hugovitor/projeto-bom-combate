"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import type { SimNao } from "@/lib/schema";

interface FieldWrapperProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

export function FieldWrapper({
  id,
  label,
  required,
  hint,
  error,
  children,
}: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-[#111111]"
      >
        {label}
        {required && (
          <span className="ml-1 text-[#c81e2b]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {hint && <p className="text-xs text-[#5c636e] leading-relaxed">{hint}</p>}
      {children}
      {error && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-[#c81e2b]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

const baseInputClasses =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#9ca3af] transition-colors focus:outline-none focus:ring-2 focus:ring-[#111111]/15";

export function inputClassName(hasError?: boolean) {
  return `${baseInputClasses} ${
    hasError
      ? "border-[#c81e2b] focus:border-[#c81e2b] focus:ring-[#c81e2b]/20"
      : "border-[#d4d4d0] hover:border-[#a8a8a3] focus:border-[#111111]"
  }`;
}

interface SimNaoQuestionCardProps {
  id: string;
  numero: string;
  pergunta: string;
  subtexto?: string;
  valor: SimNao;
  detalhes: string;
  detalhesLabel: string;
  detalhesPlaceholder: string;
  erroDetalhes?: string;
  destaqueTipo?: "clinico" | "acolhimento";
  onChangeValor: (valor: SimNao) => void;
  onChangeDetalhes: (valor: string) => void;
}

export function SimNaoQuestionCard({
  id,
  numero,
  pergunta,
  subtexto,
  valor,
  detalhes,
  detalhesLabel,
  detalhesPlaceholder,
  erroDetalhes,
  destaqueTipo = "clinico",
  onChangeValor,
  onChangeDetalhes,
}: SimNaoQuestionCardProps) {
  const isSim = valor === "sim";
  const borderAccent = isSim
    ? destaqueTipo === "clinico"
      ? "border-amber-400 bg-amber-50/40"
      : "border-sky-300 bg-sky-50/40"
    : "border-[#e2e2df] bg-white";

  return (
    <div
      className={`rounded-xl border p-4 transition-all ${borderAccent}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1 pr-2">
          <div className="flex items-start gap-2">
            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#111111] text-[11px] font-bold text-white">
              {numero}
            </span>
            <p className="text-sm font-semibold text-[#111111] leading-snug">
              {pergunta}
            </p>
          </div>
          {subtexto && (
            <p className="pl-7 text-xs text-[#5c636e] leading-relaxed">
              {subtexto}
            </p>
          )}
        </div>

        <div
          role="radiogroup"
          aria-label={pergunta}
          className="flex shrink-0 gap-2 pl-7 sm:pl-0"
        >
          <button
            type="button"
            role="radio"
            aria-checked={valor === "nao"}
            onClick={() => onChangeValor("nao")}
            className={`min-w-[74px] rounded-lg border px-3.5 py-2 text-xs font-bold uppercase tracking-wide transition-all cursor-pointer ${
              valor === "nao"
                ? "border-[#111111] bg-[#111111] text-white shadow-xs"
                : "border-[#d4d4d0] bg-white text-[#5c636e] hover:border-[#111111] hover:text-[#111111]"
            }`}
          >
            Não
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={valor === "sim"}
            onClick={() => onChangeValor("sim")}
            className={`min-w-[74px] rounded-lg border px-3.5 py-2 text-xs font-bold uppercase tracking-wide transition-all cursor-pointer ${
              valor === "sim"
                ? destaqueTipo === "clinico"
                  ? "border-[#c81e2b] bg-[#c81e2b] text-white shadow-xs"
                  : "border-sky-700 bg-sky-700 text-white shadow-xs"
                : "border-[#d4d4d0] bg-white text-[#5c636e] hover:border-[#111111] hover:text-[#111111]"
            }`}
          >
            Sim
          </button>
        </div>
      </div>

      {isSim && (
        <div className="mt-3.5 pl-0 sm:pl-7 space-y-1.5">
          <label
            htmlFor={`${id}-detalhes`}
            className="block text-xs font-semibold text-[#111111]"
          >
            {detalhesLabel} <span className="text-[#c81e2b]">*</span>
          </label>
          <textarea
            id={`${id}-detalhes`}
            rows={2}
            value={detalhes}
            onChange={(e) => onChangeDetalhes(e.target.value)}
            placeholder={detalhesPlaceholder}
            className={inputClassName(Boolean(erroDetalhes))}
          />
          {erroDetalhes && (
            <p
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-[#c81e2b]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{erroDetalhes}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
