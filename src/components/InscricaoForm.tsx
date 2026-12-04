"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Copy,
  FileCheck2,
  HeartPulse,
  Loader2,
  Lock,
  ScrollText,
  Send,
  ShieldAlert,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { PROJETO_CONFIG } from "@/config/projeto";
import {
  avaliarAlertasSaude,
  calcularIdade,
  formatarCPF,
  formatarDataBR,
  formatarTelefone,
  inscricaoSchema,
  resumirAutorizacaoImagem,
  sugerirTurmaPorIdade,
  type InscricaoFormData,
} from "@/lib/schema";
import {
  FieldWrapper,
  SimNaoQuestionCard,
  inputClassName,
} from "@/components/FormPrimitives";
import {
  SuccessReceipt,
  type InscricaoReceiptData,
} from "@/components/SuccessReceipt";

const INITIAL_FORM_DATA: InscricaoFormData = {
  nomeAluno: "",
  dataNascimento: "",
  cpfAluno: "",
  telefonePrincipal: "",
  email: "",
  endereco: "",
  experiencia: PROJETO_CONFIG.opcoesExperiencia[0],
  faixaAtual: PROJETO_CONFIG.opcoesFaixa[0],
  turma: PROJETO_CONFIG.opcoesTurma[3],

  nomeResponsavel: "",
  parentescoResponsavel: "",
  cpfResponsavel: "",
  telefoneResponsavel: "",
  pessoasAutorizadasBuscar: "",

  emergenciaNome: "",
  emergenciaParentesco: "",
  emergenciaTelefone: "",

  possuiCondicaoSaude: "nao",
  condicaoSaudeDetalhes: "",
  usaMedicamentos: "nao",
  medicamentosDetalhes: "",
  historicoLesoesCrises: "nao",
  lesoesCrisesDetalhes: "",
  sintomasCardiacos: "nao",
  sintomasCardiacosDetalhes: "",
  necessitaApoioAdaptacao: "nao",
  apoioAdaptacaoDetalhes: "",
  sensibilidadeEstimulos: "nao",
  sensibilidadeEstimulosDetalhes: "",
  comoAcolherDesconforto: "",
  outrasRecomendacoesSeguranca: "",

  aceiteVeracidadeSaude: false,
  aceiteTermoParticipacao: false,
  aceiteRegulamento: false,

  imagemRedesSociais: false,
  imagemImpressos: false,
  imagemApresentacoes: false,
  imagemNaoAutorizo: false,

  nomeAssinatura: "",
};

const STEPS = [
  { id: 1, codigo: "01", titulo: "Aluno", descricao: "Cadastro inicial", icon: User },
  { id: 2, codigo: "02", titulo: "Responsável", descricao: "Guarda e emergência", icon: Users },
  { id: 3, codigo: "03", titulo: "Saúde", descricao: "Saúde e acolhimento", icon: HeartPulse },
  { id: 4, codigo: "04", titulo: "Termos", descricao: "Consentimento e envio", icon: FileCheck2 },
] as const;

const STEP_FIELDS: Record<number, (keyof InscricaoFormData)[]> = {
  1: [
    "nomeAluno",
    "dataNascimento",
    "cpfAluno",
    "telefonePrincipal",
    "email",
    "endereco",
    "experiencia",
    "faixaAtual",
    "turma",
  ],
  2: [
    "nomeResponsavel",
    "parentescoResponsavel",
    "cpfResponsavel",
    "telefoneResponsavel",
    "pessoasAutorizadasBuscar",
    "emergenciaNome",
    "emergenciaParentesco",
    "emergenciaTelefone",
  ],
  3: [
    "possuiCondicaoSaude",
    "condicaoSaudeDetalhes",
    "usaMedicamentos",
    "medicamentosDetalhes",
    "historicoLesoesCrises",
    "lesoesCrisesDetalhes",
    "sintomasCardiacos",
    "sintomasCardiacosDetalhes",
    "necessitaApoioAdaptacao",
    "apoioAdaptacaoDetalhes",
    "sensibilidadeEstimulos",
    "sensibilidadeEstimulosDetalhes",
    "comoAcolherDesconforto",
    "outrasRecomendacoesSeguranca",
    "aceiteVeracidadeSaude",
  ],
  4: [
    "aceiteTermoParticipacao",
    "aceiteRegulamento",
    "imagemRedesSociais",
    "imagemImpressos",
    "imagemApresentacoes",
    "imagemNaoAutorizo",
    "nomeAssinatura",
  ],
};

export function InscricaoForm() {
  const [form, setForm] = useState<InscricaoFormData>(INITIAL_FORM_DATA);
  const [step, setStep] = useState<number>(1);
  const [errors, setErrors] = useState<Partial<Record<keyof InscricaoFormData, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<InscricaoReceiptData | null>(null);
  const [turmaEditadaManualmente, setTurmaEditadaManualmente] = useState(false);

  const formTopRef = useRef<HTMLDivElement>(null);

  const idade = useMemo(() => calcularIdade(form.dataNascimento), [form.dataNascimento]);
  const ehMenor = idade !== null && idade < 18;
  const alertas = useMemo(() => avaliarAlertasSaude(form), [form]);

  const hojeFormatado = useMemo(() => {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date());
  }, []);

  function updateField<K extends keyof InscricaoFormData>(
    key: K,
    value: InscricaoFormData[K]
  ) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };

      if (key === "dataNascimento" && !turmaEditadaManualmente) {
        const novaIdade = calcularIdade(String(value));
        next.turma = sugerirTurmaPorIdade(novaIdade);
      }

      return next;
    });

    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  function handleImagemToggle(
    campo:
      | "imagemRedesSociais"
      | "imagemImpressos"
      | "imagemApresentacoes"
      | "imagemNaoAutorizo",
    checked: boolean
  ) {
    setForm((prev) => {
      if (campo === "imagemNaoAutorizo") {
        return {
          ...prev,
          imagemNaoAutorizo: checked,
          imagemRedesSociais: checked ? false : prev.imagemRedesSociais,
          imagemImpressos: checked ? false : prev.imagemImpressos,
          imagemApresentacoes: checked ? false : prev.imagemApresentacoes,
        };
      }
      return {
        ...prev,
        [campo]: checked,
        imagemNaoAutorizo: checked ? false : prev.imagemNaoAutorizo,
      };
    });
  }

  function copiarResponsavelParaEmergencia() {
    setForm((prev) => ({
      ...prev,
      emergenciaNome: prev.nomeResponsavel,
      emergenciaParentesco: prev.parentescoResponsavel,
      emergenciaTelefone: prev.telefoneResponsavel,
    }));
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.emergenciaNome;
      delete copy.emergenciaParentesco;
      delete copy.emergenciaTelefone;
      return copy;
    });
  }

  function scrollToTop() {
    formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function validarEtapa(numeroEtapa: number): boolean {
    const parsed = inscricaoSchema.safeParse(form);
    if (parsed.success) {
      setErrors({});
      return true;
    }

    const camposDaEtapa = new Set(STEP_FIELDS[numeroEtapa]);
    const stepErrors: Partial<Record<keyof InscricaoFormData, string>> = {};

    for (const issue of parsed.error.issues) {
      const fieldName = issue.path[0] as keyof InscricaoFormData | undefined;
      if (fieldName && camposDaEtapa.has(fieldName) && !stepErrors[fieldName]) {
        stepErrors[fieldName] = issue.message;
      }
    }

    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      scrollToTop();
      return false;
    }

    setErrors({});
    return true;
  }

  function avancarEtapa() {
    setSubmitError(null);
    if (validarEtapa(step)) {
      setStep((s) => Math.min(4, s + 1));
      scrollToTop();
    }
  }

  function voltarEtapa() {
    setSubmitError(null);
    setStep((s) => Math.max(1, s - 1));
    scrollToTop();
  }

  function irParaEtapa(alvo: number) {
    if (alvo < step) {
      setSubmitError(null);
      setStep(alvo);
      scrollToTop();
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    const parsed = inscricaoSchema.safeParse(form);
    if (!parsed.success) {
      const allErrors: Partial<Record<keyof InscricaoFormData, string>> = {};
      for (const issue of parsed.error.issues) {
        const fieldName = issue.path[0] as keyof InscricaoFormData | undefined;
        if (fieldName && !allErrors[fieldName]) {
          allErrors[fieldName] = issue.message;
        }
      }
      setErrors(allErrors);

      // Leva o usuário para a primeira etapa que contém erro
      for (const s of [1, 2, 3, 4]) {
        if (STEP_FIELDS[s].some((f) => Boolean(allErrors[f]))) {
          setStep(s);
          break;
        }
      }
      scrollToTop();
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/inscricao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const payload = await res.json();

      if (!res.ok) {
        if (payload?.fieldErrors) {
          setErrors(payload.fieldErrors);
        }
        setSubmitError(
          payload?.error ||
            "Não foi possível concluir o envio da inscrição. Tente novamente."
        );
        scrollToTop();
        return;
      }

      setReceipt(payload.receipt);
      scrollToTop();
    } catch {
      setSubmitError(
        "Erro de conexão ao enviar sua inscrição. Verifique sua internet e tente novamente."
      );
      scrollToTop();
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleNovaInscricao() {
    setForm(INITIAL_FORM_DATA);
    setErrors({});
    setSubmitError(null);
    setReceipt(null);
    setTurmaEditadaManualmente(false);
    setStep(1);
    scrollToTop();
  }

  if (receipt) {
    return (
      <div ref={formTopRef}>
        <SuccessReceipt
          receipt={receipt}
          onNovaInscricao={handleNovaInscricao}
        />
      </div>
    );
  }

  const totalStepErrors = Object.keys(errors).length;

  return (
    <div ref={formTopRef} className="space-y-6">
      {/* Navegação das etapas */}
      <nav
        aria-label="Etapas da inscrição"
        className="rounded-2xl border border-[#e2e2df] bg-white p-3 sm:p-4 shadow-xs"
      >
        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((item) => {
            const Icon = item.icon;
            const concluida = step > item.id;
            const atual = step === item.id;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => irParaEtapa(item.id)}
                  disabled={!concluida}
                  className={`group flex w-full flex-col items-center rounded-xl px-2 py-2.5 text-center transition-all sm:flex-row sm:items-center sm:gap-3 sm:px-3 sm:text-left ${
                    atual
                      ? "bg-[#111111] text-white shadow-xs"
                      : concluida
                      ? "bg-[#f6f6f4] text-[#111111] hover:bg-[#ecece8] cursor-pointer"
                      : "bg-transparent text-[#8a9099] cursor-default"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                      atual
                        ? "bg-[#c81e2b] text-white"
                        : concluida
                        ? "bg-emerald-600 text-white"
                        : "border border-[#d4d4d0] bg-white text-[#8a9099]"
                    }`}
                  >
                    {concluida ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Icon className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="mt-1 sm:mt-0 min-w-0">
                    <p className="text-[11px] font-bold leading-tight truncate sm:text-xs">
                      <span className="hidden sm:inline">{item.codigo} / </span>
                      {item.titulo}
                    </p>
                    <p
                      className={`hidden text-[11px] truncate lg:block ${
                        atual ? "text-white/70" : "text-[#5c636e]"
                      }`}
                    >
                      {item.descricao}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Banner de erro global / validação */}
      {(totalStepErrors > 0 || submitError) && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[#c81e2b]/30 bg-red-50 p-4 text-sm text-[#8a121c]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#c81e2b]" />
          <div>
            <p className="font-semibold">
              {submitError || "Revise os campos destacados antes de continuar"}
            </p>
            {!submitError && (
              <p className="mt-0.5 text-xs">
                Encontramos {totalStepErrors}{" "}
                {totalStepErrors === 1 ? "campo pendente" : "campos pendentes"}{" "}
                nesta etapa.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Card principal do formulário */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-[#e2e2df] bg-white shadow-sm overflow-hidden"
      >
        {/* ================= ETAPA 1: CADASTRO DO ALUNO ================= */}
        {step === 1 && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#e2e2df] pb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#c81e2b]">
                Ficha 01 • Cadastro do Aluno
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#111111]">
                Dados pessoais do aluno
              </h2>
              <p className="mt-1 text-sm text-[#5c636e]">
                Preencha os dados de quem vai treinar no tatame. A idade define
                automaticamente se será exigida autorização do responsável legal.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FieldWrapper
                  id="nomeAluno"
                  label="Nome completo do aluno"
                  required
                  error={errors.nomeAluno}
                >
                  <input
                    id="nomeAluno"
                    type="text"
                    autoComplete="name"
                    value={form.nomeAluno}
                    onChange={(e) => updateField("nomeAluno", e.target.value)}
                    placeholder="Ex.: Lucas Gabriel Ferreira"
                    className={inputClassName(Boolean(errors.nomeAluno))}
                  />
                </FieldWrapper>
              </div>

              <div>
                <FieldWrapper
                  id="dataNascimento"
                  label="Data de nascimento"
                  required
                  error={errors.dataNascimento}
                >
                  <input
                    id="dataNascimento"
                    type="date"
                    value={form.dataNascimento}
                    onChange={(e) =>
                      updateField("dataNascimento", e.target.value)
                    }
                    className={inputClassName(Boolean(errors.dataNascimento))}
                  />
                </FieldWrapper>

                {idade !== null && (
                  <div
                    className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      ehMenor
                        ? "bg-amber-100 text-amber-900"
                        : "bg-emerald-100 text-emerald-900"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {ehMenor
                      ? `${idade} anos — Menor de idade (exigirá responsável legal)`
                      : `${idade} anos — Maior de idade (termo assinado pelo aluno)`}
                  </div>
                )}
              </div>

              <div>
                <FieldWrapper
                  id="cpfAluno"
                  label={
                    ehMenor
                      ? "CPF do aluno (opcional para menores)"
                      : "CPF do aluno"
                  }
                  required={!ehMenor}
                  hint={
                    ehMenor
                      ? "O CPF do responsável será solicitado na próxima etapa."
                      : "Obrigatório para alunos maiores de 18 anos."
                  }
                  error={errors.cpfAluno}
                >
                  <input
                    id="cpfAluno"
                    type="text"
                    inputMode="numeric"
                    value={form.cpfAluno}
                    onChange={(e) =>
                      updateField("cpfAluno", formatarCPF(e.target.value))
                    }
                    placeholder="000.000.000-00"
                    className={inputClassName(Boolean(errors.cpfAluno))}
                  />
                </FieldWrapper>
              </div>

              <div>
                <FieldWrapper
                  id="telefonePrincipal"
                  label="Telefone principal (WhatsApp)"
                  required
                  hint="Canal usado para avisos da turma e confirmação da vaga."
                  error={errors.telefonePrincipal}
                >
                  <input
                    id="telefonePrincipal"
                    type="tel"
                    inputMode="tel"
                    value={form.telefonePrincipal}
                    onChange={(e) =>
                      updateField(
                        "telefonePrincipal",
                        formatarTelefone(e.target.value)
                      )
                    }
                    placeholder="(61) 99999-9999"
                    className={inputClassName(Boolean(errors.telefonePrincipal))}
                  />
                </FieldWrapper>
              </div>

              <div>
                <FieldWrapper
                  id="email"
                  label="E-mail (opcional)"
                  error={errors.email}
                >
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="exemplo@email.com"
                    className={inputClassName(Boolean(errors.email))}
                  />
                </FieldWrapper>
              </div>

              <div className="sm:col-span-2">
                <FieldWrapper
                  id="endereco"
                  label="Endereço completo"
                  required
                  hint="Rua/Chácara/Condomínio, número, bairro e cidade."
                  error={errors.endereco}
                >
                  <input
                    id="endereco"
                    type="text"
                    autoComplete="street-address"
                    value={form.endereco}
                    onChange={(e) => updateField("endereco", e.target.value)}
                    placeholder="Ex.: Rua 4, Chácara 120, Casa 3 — Vicente Pires, Brasília/DF"
                    className={inputClassName(Boolean(errors.endereco))}
                  />
                </FieldWrapper>
              </div>
            </div>

            {/* Bloco Jiu-Jitsu (conforme Ficha 02) */}
            <div className="rounded-xl border border-[#e2e2df] bg-[#fafaf8] p-5 space-y-4">
              <h3 className="text-sm font-bold text-[#111111]">
                Experiência no Jiu-Jitsu e Turma
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FieldWrapper
                  id="experiencia"
                  label="Experiência prévia"
                  required
                  error={errors.experiencia}
                >
                  <select
                    id="experiencia"
                    value={form.experiencia}
                    onChange={(e) => updateField("experiencia", e.target.value)}
                    className={inputClassName(Boolean(errors.experiencia))}
                  >
                    {PROJETO_CONFIG.opcoesExperiencia.map((op) => (
                      <option key={op} value={op}>
                        {op}
                      </option>
                    ))}
                  </select>
                </FieldWrapper>

                <FieldWrapper
                  id="faixaAtual"
                  label="Faixa atual"
                  required
                  error={errors.faixaAtual}
                >
                  <select
                    id="faixaAtual"
                    value={form.faixaAtual}
                    onChange={(e) => updateField("faixaAtual", e.target.value)}
                    className={inputClassName(Boolean(errors.faixaAtual))}
                  >
                    {PROJETO_CONFIG.opcoesFaixa.map((op) => (
                      <option key={op} value={op}>
                        {op}
                      </option>
                    ))}
                  </select>
                </FieldWrapper>

                <FieldWrapper
                  id="turma"
                  label="Turma pretendida"
                  required
                  error={errors.turma}
                >
                  <select
                    id="turma"
                    value={form.turma}
                    onChange={(e) => {
                      setTurmaEditadaManualmente(true);
                      updateField("turma", e.target.value);
                    }}
                    className={inputClassName(Boolean(errors.turma))}
                  >
                    {PROJETO_CONFIG.opcoesTurma.map((op) => (
                      <option key={op} value={op}>
                        {op}
                      </option>
                    ))}
                  </select>
                </FieldWrapper>
              </div>
            </div>
          </div>
        )}

        {/* ================= ETAPA 2: RESPONSÁVEL & EMERGÊNCIA ================= */}
        {step === 2 && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#e2e2df] pb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#c81e2b]">
                Ficha 02 • Responsável e Segurança
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#111111]">
                {ehMenor
                  ? "Responsável legal e contato de emergência"
                  : "Contato de emergência"}
              </h2>
              <p className="mt-1 text-sm text-[#5c636e]">
                {ehMenor
                  ? `Como ${form.nomeAluno || "o aluno"} tem ${idade} anos (menor de 18), precisamos dos dados do responsável legal e de quem pode buscá-lo na igreja.`
                  : "Por segurança no tatame, precisamos de um contato de emergência para acionar caso necessário."}
              </p>
            </div>

            {ehMenor ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-5 space-y-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[#111111]">
                      Dados do Responsável Legal
                    </h3>
                    <p className="text-xs text-[#5c636e]">
                      O responsável legal assinará o termo de autorização na
                      etapa final.
                    </p>
                  </div>
                  <span className="inline-flex w-fit items-center rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                    Obrigatório para menor de 18 anos
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <FieldWrapper
                      id="nomeResponsavel"
                      label="Nome completo do responsável legal"
                      required
                      error={errors.nomeResponsavel}
                    >
                      <input
                        id="nomeResponsavel"
                        type="text"
                        value={form.nomeResponsavel}
                        onChange={(e) =>
                          updateField("nomeResponsavel", e.target.value)
                        }
                        placeholder="Nome completo do pai, mãe ou tutor legal"
                        className={inputClassName(
                          Boolean(errors.nomeResponsavel)
                        )}
                      />
                    </FieldWrapper>
                  </div>

                  <FieldWrapper
                    id="parentescoResponsavel"
                    label="Parentesco"
                    required
                    error={errors.parentescoResponsavel}
                  >
                    <select
                      id="parentescoResponsavel"
                      value={form.parentescoResponsavel}
                      onChange={(e) =>
                        updateField("parentescoResponsavel", e.target.value)
                      }
                      className={inputClassName(
                        Boolean(errors.parentescoResponsavel)
                      )}
                    >
                      <option value="">Selecione...</option>
                      {PROJETO_CONFIG.opcoesParentesco.map((op) => (
                        <option key={op} value={op}>
                          {op}
                        </option>
                      ))}
                    </select>
                  </FieldWrapper>

                  <FieldWrapper
                    id="cpfResponsavel"
                    label="CPF do responsável legal"
                    required
                    error={errors.cpfResponsavel}
                  >
                    <input
                      id="cpfResponsavel"
                      type="text"
                      inputMode="numeric"
                      value={form.cpfResponsavel}
                      onChange={(e) =>
                        updateField(
                          "cpfResponsavel",
                          formatarCPF(e.target.value)
                        )
                      }
                      placeholder="000.000.000-00"
                      className={inputClassName(Boolean(errors.cpfResponsavel))}
                    />
                  </FieldWrapper>

                  <FieldWrapper
                    id="telefoneResponsavel"
                    label="Telefone / WhatsApp do responsável"
                    required
                    error={errors.telefoneResponsavel}
                  >
                    <input
                      id="telefoneResponsavel"
                      type="tel"
                      inputMode="tel"
                      value={form.telefoneResponsavel}
                      onChange={(e) =>
                        updateField(
                          "telefoneResponsavel",
                          formatarTelefone(e.target.value)
                        )
                      }
                      placeholder="(61) 99999-9999"
                      className={inputClassName(
                        Boolean(errors.telefoneResponsavel)
                      )}
                    />
                  </FieldWrapper>

                  <div className="sm:col-span-2">
                    <FieldWrapper
                      id="pessoasAutorizadasBuscar"
                      label="Pessoas autorizadas a buscar o aluno"
                      required
                      hint="Informe os nomes (e parentesco) de quem tem autorização para retirar o menor após o treino na igreja."
                      error={errors.pessoasAutorizadasBuscar}
                    >
                      <textarea
                        id="pessoasAutorizadasBuscar"
                        rows={2}
                        value={form.pessoasAutorizadasBuscar}
                        onChange={(e) =>
                          updateField("pessoasAutorizadasBuscar", e.target.value)
                        }
                        placeholder="Ex.: Maria Ferreira (mãe), João Ferreira (pai), Ana Paula (tia)"
                        className={inputClassName(
                          Boolean(errors.pessoasAutorizadasBuscar)
                        )}
                      />
                    </FieldWrapper>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-semibold">
                    Inscrição de aluno maior de idade ({idade} anos)
                  </p>
                  <p className="mt-0.5 text-xs text-emerald-800">
                    Não é necessário preencher dados de responsável legal. Basta
                    informar um contato alternativo de emergência abaixo.
                  </p>
                </div>
              </div>
            )}

            {/* Contato de emergência */}
            <div className="rounded-xl border border-[#e2e2df] bg-[#fafaf8] p-5 space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#111111]">
                    Contato de Emergência
                  </h3>
                  <p className="text-xs text-[#5c636e]">
                    Pessoa a ser acionada imediatamente em caso de mal-estar ou
                    intercorrência durante o treino.
                  </p>
                </div>
                {ehMenor && form.nomeResponsavel && (
                  <button
                    type="button"
                    onClick={copiarResponsavelParaEmergencia}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#111111] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#f0f0ec] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Usar dados do responsável
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FieldWrapper
                  id="emergenciaNome"
                  label="Nome do contato"
                  required
                  error={errors.emergenciaNome}
                >
                  <input
                    id="emergenciaNome"
                    type="text"
                    value={form.emergenciaNome}
                    onChange={(e) =>
                      updateField("emergenciaNome", e.target.value)
                    }
                    placeholder="Nome completo"
                    className={inputClassName(Boolean(errors.emergenciaNome))}
                  />
                </FieldWrapper>

                <FieldWrapper
                  id="emergenciaParentesco"
                  label="Parentesco / relação"
                  required
                  error={errors.emergenciaParentesco}
                >
                  <input
                    id="emergenciaParentesco"
                    type="text"
                    value={form.emergenciaParentesco}
                    onChange={(e) =>
                      updateField("emergenciaParentesco", e.target.value)
                    }
                    placeholder="Ex.: Mãe, Esposa, Irmão"
                    className={inputClassName(
                      Boolean(errors.emergenciaParentesco)
                    )}
                  />
                </FieldWrapper>

                <FieldWrapper
                  id="emergenciaTelefone"
                  label="Telefone de emergência"
                  required
                  error={errors.emergenciaTelefone}
                >
                  <input
                    id="emergenciaTelefone"
                    type="tel"
                    inputMode="tel"
                    value={form.emergenciaTelefone}
                    onChange={(e) =>
                      updateField(
                        "emergenciaTelefone",
                        formatarTelefone(e.target.value)
                      )
                    }
                    placeholder="(61) 99999-9999"
                    className={inputClassName(
                      Boolean(errors.emergenciaTelefone)
                    )}
                  />
                </FieldWrapper>
              </div>
            </div>
          </div>
        )}

        {/* ================= ETAPA 3: SAÚDE E ACOLHIMENTO ================= */}
        {step === 3 && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#e2e2df] pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-widest text-[#c81e2b]">
                  Ficha 03 • Saúde e Acolhimento
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-3 py-1 text-[11px] font-semibold text-white">
                  <Lock className="h-3 w-3" />
                  CONFIDENCIAL — acesso restrito à equipe autorizada
                </span>
              </div>
              <h2 className="mt-2 text-xl font-bold text-[#111111]">
                Questionário de saúde (PAR-Q) e acolhimento
              </h2>
              <p className="mt-1 text-sm text-[#5c636e]">
                Responda com atenção. Estas informações garantem a integridade
                física e um ambiente seguro e acolhedor no tatame.
              </p>
            </div>

            {/* Parte A: Triagem clínica / PAR-Q */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5c636e]">
                Condições de Saúde e Prática Física
              </h3>

              <SimNaoQuestionCard
                id="possuiCondicaoSaude"
                numero="1"
                pergunta="Possui alguma condição de saúde, alergia ou restrição à atividade física?"
                subtexto="Inclui alergias a medicamentos/alimentos, asma, diabetes, epilepsia ou limitações físicas."
                valor={form.possuiCondicaoSaude}
                detalhes={form.condicaoSaudeDetalhes}
                detalhesLabel="Qual condição, alergia ou restrição?"
                detalhesPlaceholder="Descreva a condição e quais cuidados a equipe deve ter..."
                erroDetalhes={errors.condicaoSaudeDetalhes}
                onChangeValor={(v) => updateField("possuiCondicaoSaude", v)}
                onChangeDetalhes={(v) =>
                  updateField("condicaoSaudeDetalhes", v)
                }
              />

              <SimNaoQuestionCard
                id="usaMedicamentos"
                numero="2"
                pergunta="Faz uso contínuo de medicamentos ou há orientações médicas relevantes para a aula?"
                subtexto="Ex.: bombinha para asma, insulina, medicação controlada ou remédio de emergência."
                valor={form.usaMedicamentos}
                detalhes={form.medicamentosDetalhes}
                detalhesLabel="Quais medicamentos utiliza e quais orientações médicas?"
                detalhesPlaceholder="Informe nome do medicamento, horários e orientações..."
                erroDetalhes={errors.medicamentosDetalhes}
                onChangeValor={(v) => updateField("usaMedicamentos", v)}
                onChangeDetalhes={(v) => updateField("medicamentosDetalhes", v)}
              />

              <SimNaoQuestionCard
                id="historicoLesoesCrises"
                numero="3"
                pergunta="Já apresentou lesões, cirurgias, desmaios, convulsões ou dificuldades respiratórias?"
                subtexto="Inclui lesões em joelho, ombro, coluna, fraturas recentes, tonturas ou perda de consciência."
                valor={form.historicoLesoesCrises}
                detalhes={form.lesoesCrisesDetalhes}
                detalhesLabel="Descreva o histórico (quando ocorreu e se há limitação atual)"
                detalhesPlaceholder="Ex.: Cirurgia no joelho direito em 2024; episódios de falta de ar em esforço intenso..."
                erroDetalhes={errors.lesoesCrisesDetalhes}
                onChangeValor={(v) => updateField("historicoLesoesCrises", v)}
                onChangeDetalhes={(v) => updateField("lesoesCrisesDetalhes", v)}
              />

              <SimNaoQuestionCard
                id="sintomasCardiacos"
                numero="4"
                pergunta="Possui condição cardíaca, pressão alta ou já sentiu dor no peito durante atividade física?"
                subtexto="Ou algum médico já recomendou que a atividade física fosse feita apenas com supervisão médica."
                valor={form.sintomasCardiacos}
                detalhes={form.sintomasCardiacosDetalhes}
                detalhesLabel="Informe os detalhes e se possui liberação médica"
                detalhesPlaceholder="Descreva a condição cardíaca/pressão e orientações do médico..."
                erroDetalhes={errors.sintomasCardiacosDetalhes}
                onChangeValor={(v) => updateField("sintomasCardiacos", v)}
                onChangeDetalhes={(v) =>
                  updateField("sintomasCardiacosDetalhes", v)
                }
              />

              {alertas.alertaClinico && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 leading-relaxed">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#c81e2b]" />
                  <div>
                    <p className="font-bold text-sm">
                      Atenção: recomendamos avaliação / atestado médico
                    </p>
                    <p className="mt-0.5">
                      Você pode concluir sua inscrição normalmente. Como foi
                      sinalizada uma condição de saúde, sua ficha terá um aviso
                      de atenção para a equipe e poderemos solicitar um atestado
                      médico de liberação antes dos treinos práticos.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Parte B: Acolhimento e inclusão (direto da Ficha 03 oficial) */}
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5c636e]">
                Acolhimento, Inclusão e Cuidado Individual
              </h3>

              <SimNaoQuestionCard
                id="necessitaApoioAdaptacao"
                numero="5"
                pergunta="Necessita de algum apoio ou adaptação para participar das aulas?"
                subtexto="Ex.: apoio pedagógico, ritmo adaptado, acompanhamento específico ou condição neurodivergente/PCD."
                valor={form.necessitaApoioAdaptacao}
                detalhes={form.apoioAdaptacaoDetalhes}
                detalhesLabel="Quais apoios ou adaptações ajudam na participação?"
                detalhesPlaceholder="Conte como a equipe pode preparar melhor o ambiente e as instruções..."
                erroDetalhes={errors.apoioAdaptacaoDetalhes}
                destaqueTipo="acolhimento"
                onChangeValor={(v) => updateField("necessitaApoioAdaptacao", v)}
                onChangeDetalhes={(v) =>
                  updateField("apoioAdaptacaoDetalhes", v)
                }
              />

              <SimNaoQuestionCard
                id="sensibilidadeEstimulos"
                numero="6"
                pergunta="Há sensibilidade a sons, toque físico ou outros estímulos?"
                subtexto="Importante no Jiu-Jitsu para que o professor conduza o contato físico de forma gradual e respeitosa."
                valor={form.sensibilidadeEstimulos}
                detalhes={form.sensibilidadeEstimulosDetalhes}
                detalhesLabel="Descreva as sensibilidades observadas"
                detalhesPlaceholder="Ex.: Desconforto com barulhos altos, toque inesperado no pescoço/rosto..."
                erroDetalhes={errors.sensibilidadeEstimulosDetalhes}
                destaqueTipo="acolhimento"
                onChangeValor={(v) => updateField("sensibilidadeEstimulos", v)}
                onChangeDetalhes={(v) =>
                  updateField("sensibilidadeEstimulosDetalhes", v)
                }
              />

              <div className="grid grid-cols-1 gap-4 pt-1">
                <FieldWrapper
                  id="comoAcolherDesconforto"
                  label="Como a equipe pode identificar e acolher momentos de desconforto? (opcional)"
                  hint="Sinais de cansaço, ansiedade ou desconforto e o que costuma ajudar o aluno a se acalmar."
                >
                  <textarea
                    id="comoAcolherDesconforto"
                    rows={2}
                    value={form.comoAcolherDesconforto}
                    onChange={(e) =>
                      updateField("comoAcolherDesconforto", e.target.value)
                    }
                    placeholder="Ex.: Se ficar muito quieto, oferecer pausa rápida para beber água e conversar em tom calmo."
                    className={inputClassName(false)}
                  />
                </FieldWrapper>

                <FieldWrapper
                  id="outrasRecomendacoesSeguranca"
                  label="Há outras informações ou recomendações importantes para a segurança do aluno? (opcional)"
                >
                  <textarea
                    id="outrasRecomendacoesSeguranca"
                    rows={2}
                    value={form.outrasRecomendacoesSeguranca}
                    onChange={(e) =>
                      updateField(
                        "outrasRecomendacoesSeguranca",
                        e.target.value
                      )
                    }
                    placeholder="Tipo sanguíneo, plano de saúde/SUS ou qualquer outra observação relevante."
                    className={inputClassName(false)}
                  />
                </FieldWrapper>
              </div>
            </div>

            {/* Compromisso da Ficha 03 */}
            <div
              className={`rounded-xl border p-4 ${
                errors.aceiteVeracidadeSaude
                  ? "border-[#c81e2b] bg-red-50/60"
                  : "border-[#e2e2df] bg-[#fafaf8]"
              }`}
            >
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.aceiteVeracidadeSaude}
                  onChange={(e) =>
                    updateField("aceiteVeracidadeSaude", e.target.checked)
                  }
                  className="mt-1 h-4 w-4 rounded border-[#b8b8b2] accent-[#111111]"
                />
                <span className="text-xs sm:text-sm text-[#111111] leading-relaxed">
                  <strong>Compromisso de saúde e privacidade:</strong> Declaro
                  que as informações acima são verdadeiras e comprometo-me a
                  informar alterações relevantes à equipe. Estou ciente de que
                  os dados serão utilizados exclusivamente para segurança e
                  acolhimento no {PROJETO_CONFIG.nome}, conforme aviso de
                  privacidade da instituição.{" "}
                  <span className="text-[#c81e2b]">*</span>
                </span>
              </label>
              {errors.aceiteVeracidadeSaude && (
                <p
                  role="alert"
                  className="mt-2 pl-7 flex items-center gap-1.5 text-xs font-medium text-[#c81e2b]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.aceiteVeracidadeSaude}</span>
                </p>
              )}
            </div>
          </div>
        )}

        {/* ================= ETAPA 4: TERMOS, REGULAMENTO & ENVIO ================= */}
        {step === 4 && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#e2e2df] pb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#c81e2b]">
                Fichas 04, 05 e 06 • Termos e Consentimento
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#111111]">
                Revisão, autorização e assinatura
              </h2>
              <p className="mt-1 text-sm text-[#5c636e]">
                Leia com atenção os termos oficiais do projeto antes de concluir
                sua inscrição.
              </p>
            </div>

            {/* Resumo compacto */}
            <div className="rounded-xl border border-[#e2e2df] bg-[#fafaf8] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e2e2df]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5c636e]">
                  Resumo da Inscrição
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    ehMenor
                      ? "bg-amber-100 text-amber-900"
                      : "bg-emerald-100 text-emerald-900"
                  }`}
                >
                  {ehMenor ? "Menor de idade" : "Maior de idade"} ({idade} anos)
                </span>
              </div>
              <dl className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-[#5c636e]">Aluno</dt>
                  <dd className="font-semibold text-[#111111]">
                    {form.nomeAluno} ({formatarDataBR(form.dataNascimento)})
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5c636e]">Turma / Faixa</dt>
                  <dd className="font-semibold text-[#111111]">
                    {form.turma} • {form.faixaAtual}
                  </dd>
                </div>
                {ehMenor && (
                  <div>
                    <dt className="text-[#5c636e]">Responsável legal</dt>
                    <dd className="font-semibold text-[#111111]">
                      {form.nomeResponsavel} ({form.parentescoResponsavel})
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-[#5c636e]">Contato de emergência</dt>
                  <dd className="font-semibold text-[#111111]">
                    {form.emergenciaNome} ({form.emergenciaParentesco}) —{" "}
                    {form.emergenciaTelefone}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5c636e]">Situação de saúde</dt>
                  <dd
                    className={`font-semibold ${
                      alertas.alertaClinico
                        ? "text-[#c81e2b]"
                        : "text-emerald-700"
                    }`}
                  >
                    {alertas.alertaClinico
                      ? "Atenção de saúde sinalizada para a equipe"
                      : "Sem restrições clínicas informadas"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5c636e]">Acolhimento</dt>
                  <dd className="font-semibold text-[#111111]">
                    {alertas.necessitaAcolhimento
                      ? "Orientações especiais registradas"
                      : "Padrão"}
                  </dd>
                </div>
              </dl>
            </div>

            {/* 04 / Autorização de Participação (Adaptado para Maior vs Menor) */}
            <section className="rounded-xl border border-[#e2e2df] overflow-hidden">
              <div className="flex items-center gap-2 bg-[#111111] px-4 py-3 text-white">
                <ScrollText className="h-4 w-4 text-[#c81e2b]" />
                <h3 className="text-sm font-bold">
                  {ehMenor
                    ? "04 / Autorização de Participação (Responsável Legal)"
                    : "04 / Termo de Consentimento e Participação (Maior de 18 anos)"}
                </h3>
              </div>
              <div className="p-4 sm:p-5 space-y-3 text-xs sm:text-sm text-[#2c3138] leading-relaxed bg-white">
                {ehMenor ? (
                  <p>
                    Eu,{" "}
                    <strong className="text-[#111111]">
                      {form.nomeResponsavel || "[Responsável Legal]"}
                    </strong>{" "}
                    (CPF {form.cpfResponsavel || "—"}), na qualidade de{" "}
                    <strong>{form.parentescoResponsavel || "responsável legal"}</strong>,{" "}
                    <strong>
                      autorizo a participação do(a) menor {form.nomeAluno}
                    </strong>{" "}
                    nas atividades do{" "}
                    <strong>{PROJETO_CONFIG.nome}</strong> ({PROJETO_CONFIG.igreja}).
                    Estou ciente de que o jiu-jitsu envolve atividade física e
                    contato supervisionado, com riscos de quedas, contusões e
                    outras lesões. A equipe deverá respeitar idade,
                    desenvolvimento e condições individuais.
                  </p>
                ) : (
                  <p>
                    Eu,{" "}
                    <strong className="text-[#111111]">{form.nomeAluno}</strong>{" "}
                    (CPF {form.cpfAluno || "—"}), maior de 18 anos,{" "}
                    <strong>
                      declaro minha participação voluntária
                    </strong>{" "}
                    nas atividades do{" "}
                    <strong>{PROJETO_CONFIG.nome}</strong> ({PROJETO_CONFIG.igreja}).
                    Estou ciente de que o jiu-jitsu envolve atividade física e
                    contato supervisionado, com riscos de quedas, contusões e
                    outras lesões. A equipe deverá respeitar idade,
                    desenvolvimento e condições individuais.
                  </p>
                )}

                <p>
                  Comprometo-me a fornecer informações relevantes de saúde,
                  comunicar alterações, respeitar horários e seguir o
                  regulamento. Autorizo a equipe a acionar atendimento de
                  emergência e comunicar{" "}
                  {ehMenor ? "os responsáveis" : "o contato de emergência"}{" "}
                  quando necessário. Estou ciente do caráter social, esportivo e
                  cristão do projeto.
                </p>

                <p className="text-xs text-[#5c636e]">
                  Este termo não exclui nem limita a responsabilidade legal da
                  organização ou dos profissionais. Recebi as orientações de
                  funcionamento e tive oportunidade de esclarecer dúvidas.{" "}
                  {PROJETO_CONFIG.descricaoInstitucional}
                </p>

                <div
                  className={`mt-3 rounded-lg border p-3.5 ${
                    errors.aceiteTermoParticipacao
                      ? "border-[#c81e2b] bg-red-50/70"
                      : "border-[#e2e2df] bg-[#fafaf8]"
                  }`}
                >
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.aceiteTermoParticipacao}
                      onChange={(e) =>
                        updateField("aceiteTermoParticipacao", e.target.checked)
                      }
                      className="mt-1 h-4 w-4 rounded border-[#b8b8b2] accent-[#111111]"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-[#111111]">
                      {ehMenor
                        ? "Li, compreendi e autorizo a participação do menor nos termos acima."
                        : "Li, compreendi e concordo com o Termo de Consentimento e Participação acima."}
                      <span className="ml-1 text-[#c81e2b]">*</span>
                    </span>
                  </label>
                  {errors.aceiteTermoParticipacao && (
                    <p
                      role="alert"
                      className="mt-2 pl-7 flex items-center gap-1.5 text-xs font-medium text-[#c81e2b]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.aceiteTermoParticipacao}</span>
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* 06 / Ciência do Regulamento (10 regras oficiais) */}
            <section className="rounded-xl border border-[#e2e2df] overflow-hidden">
              <div className="flex items-center justify-between bg-[#fafaf8] border-b border-[#e2e2df] px-4 py-3">
                <h3 className="text-sm font-bold text-[#111111]">
                  05 / Ciência do Regulamento do Tatame
                </h3>
                <span className="text-[11px] font-semibold text-[#5c636e]">
                  10 regras de convivência
                </span>
              </div>
              <div className="p-4 sm:p-5 space-y-4">
                <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs sm:text-sm text-[#2c3138]">
                  {PROJETO_CONFIG.regrasRegulamento.map((regra, index) => (
                    <li
                      key={regra}
                      className="flex items-start gap-2.5 rounded-lg bg-[#fafaf8] px-3 py-2"
                    >
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#111111] text-[10px] font-bold text-white">
                        {index + 1}
                      </span>
                      <span className="leading-snug">{regra}</span>
                    </li>
                  ))}
                </ol>

                <div
                  className={`rounded-lg border p-3.5 ${
                    errors.aceiteRegulamento
                      ? "border-[#c81e2b] bg-red-50/70"
                      : "border-[#e2e2df] bg-[#fafaf8]"
                  }`}
                >
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.aceiteRegulamento}
                      onChange={(e) =>
                        updateField("aceiteRegulamento", e.target.checked)
                      }
                      className="mt-1 h-4 w-4 rounded border-[#b8b8b2] accent-[#111111]"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-[#111111]">
                      Declaro que recebi as orientações do regulamento e me
                      comprometo a colaborar para o funcionamento seguro das
                      atividades. <span className="text-[#c81e2b]">*</span>
                    </span>
                  </label>
                  {errors.aceiteRegulamento && (
                    <p
                      role="alert"
                      className="mt-2 pl-7 flex items-center gap-1.5 text-xs font-medium text-[#c81e2b]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.aceiteRegulamento}</span>
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* 05 / Autorização de Imagem (opcional e independente) */}
            <section className="rounded-xl border border-[#e2e2df] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#fafaf8] border-b border-[#e2e2df] px-4 py-3">
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-[#5c636e]" />
                  <h3 className="text-sm font-bold text-[#111111]">
                    06 / Autorização de Uso de Imagem
                  </h3>
                </div>
                <span className="rounded-full bg-white border border-[#d4d4d0] px-2.5 py-0.5 text-[11px] font-semibold text-[#5c636e]">
                  Opcional e independente da inscrição
                </span>
              </div>
              <div className="p-4 sm:p-5 space-y-3.5">
                <p className="text-xs sm:text-sm text-[#2c3138] leading-relaxed">
                  Autorizo gratuitamente o uso de imagens registradas nas
                  atividades do projeto exclusivamente para as finalidades
                  assinaladas abaixo:
                </p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="flex items-center gap-2.5 rounded-lg border border-[#e2e2df] bg-white px-3.5 py-2.5 text-sm cursor-pointer hover:border-[#111111]">
                    <input
                      type="checkbox"
                      checked={form.imagemRedesSociais}
                      onChange={(e) =>
                        handleImagemToggle(
                          "imagemRedesSociais",
                          e.target.checked
                        )
                      }
                      className="h-4 w-4 rounded accent-[#111111]"
                    />
                    <span>Redes sociais oficiais</span>
                  </label>

                  <label className="flex items-center gap-2.5 rounded-lg border border-[#e2e2df] bg-white px-3.5 py-2.5 text-sm cursor-pointer hover:border-[#111111]">
                    <input
                      type="checkbox"
                      checked={form.imagemImpressos}
                      onChange={(e) =>
                        handleImagemToggle("imagemImpressos", e.target.checked)
                      }
                      className="h-4 w-4 rounded accent-[#111111]"
                    />
                    <span>Materiais impressos de divulgação</span>
                  </label>

                  <label className="flex items-center gap-2.5 rounded-lg border border-[#e2e2df] bg-white px-3.5 py-2.5 text-sm cursor-pointer hover:border-[#111111]">
                    <input
                      type="checkbox"
                      checked={form.imagemApresentacoes}
                      onChange={(e) =>
                        handleImagemToggle(
                          "imagemApresentacoes",
                          e.target.checked
                        )
                      }
                      className="h-4 w-4 rounded accent-[#111111]"
                    />
                    <span>Apresentações institucionais</span>
                  </label>

                  <label className="flex items-center gap-2.5 rounded-lg border border-[#e2e2df] bg-[#fafaf8] px-3.5 py-2.5 text-sm font-medium cursor-pointer hover:border-[#c81e2b]">
                    <input
                      type="checkbox"
                      checked={form.imagemNaoAutorizo}
                      onChange={(e) =>
                        handleImagemToggle(
                          "imagemNaoAutorizo",
                          e.target.checked
                        )
                      }
                      className="h-4 w-4 rounded accent-[#c81e2b]"
                    />
                    <span>Não autorizo o uso de imagem</span>
                  </label>
                </div>

                <p className="text-xs text-[#5c636e] leading-relaxed">
                  A recusa não impede a participação. A autorização poderá ser
                  revogada para usos futuros mediante comunicação à coordenação
                  ({PROJETO_CONFIG.contatoInstitucional}). A instituição deverá
                  respeitar a dignidade e a privacidade do aluno.{" "}
                  <span className="font-medium text-[#111111]">
                    Seleção atual: {resumirAutorizacaoImagem(form)}.
                  </span>
                </p>
              </div>
            </section>

            {/* Assinatura Digital Nominal */}
            <div className="rounded-xl border-2 border-[#111111] bg-[#fafaf8] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#111111]">
                  Assinatura Digital ({ehMenor ? "Responsável Legal" : "Aluno"})
                </h3>
                <span className="text-xs font-medium text-[#5c636e]">
                  {PROJETO_CONFIG.cidade}, {hojeFormatado}
                </span>
              </div>

              <FieldWrapper
                id="nomeAssinatura"
                label={
                  ehMenor
                    ? "Digite o nome completo do responsável legal para confirmar"
                    : "Digite seu nome completo para confirmar a assinatura"
                }
                required
                hint={
                  ehMenor
                    ? `Assinatura eletrônica de ${form.nomeResponsavel || "responsável legal"} referente à inscrição de ${form.nomeAluno || "aluno"}.`
                    : `Assinatura eletrônica de ${form.nomeAluno || "aluno"} (maior de 18 anos).`
                }
                error={errors.nomeAssinatura}
              >
                <input
                  id="nomeAssinatura"
                  type="text"
                  value={form.nomeAssinatura}
                  onChange={(e) =>
                    updateField("nomeAssinatura", e.target.value)
                  }
                  placeholder={
                    ehMenor
                      ? form.nomeResponsavel || "Nome completo do responsável"
                      : form.nomeAluno || "Seu nome completo"
                  }
                  className={inputClassName(Boolean(errors.nomeAssinatura))}
                />
              </FieldWrapper>
            </div>
          </div>
        )}

        {/* Rodapé de navegação do formulário */}
        <div className="flex items-center justify-between gap-3 border-t border-[#e2e2df] bg-[#fafaf8] px-6 py-4 sm:px-8">
          {step > 1 ? (
            <button
              type="button"
              onClick={voltarEtapa}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl border border-[#d4d4d0] bg-white px-4 py-2.5 text-sm font-semibold text-[#111111] transition-colors hover:border-[#111111] disabled:opacity-50 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </button>
          ) : (
            <p className="text-xs text-[#5c636e]">
              <span className="text-[#c81e2b] font-bold">*</span> Campos
              obrigatórios
            </p>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={avancarEtapa}
              className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2a2a2a] cursor-pointer"
            >
              Próxima etapa
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#c81e2b] px-6 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#a11520] disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Enviando inscrição...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Finalizar e Enviar Inscrição
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
