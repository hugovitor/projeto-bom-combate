"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckSquare,
  Eye,
  FileSpreadsheet,
  HeartHandshake,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Printer,
  RefreshCw,
  Save,
  Search,
  Send,
  ShieldAlert,
  Square,
  Users,
  X,
} from "lucide-react";
import { PROJETO_CONFIG } from "@/config/projeto";
import type { RegistroInscricao } from "@/lib/registro";
import { FichaImpressaoA4 } from "@/components/FichaImpressaoA4";

type FiltroTipo = "todos" | "saude" | "acolhimento" | "menores" | "maiores";

const SESSION_KEY = "bc_admin_password";
const MAX_MESSAGE_LENGTH = 5000;

function obterTelefoneWhatsApp(registro: RegistroInscricao): string | null {
  const ehMenor = String(registro.tipoInscricao).toLowerCase().includes("menor");
  const telefone = ehMenor
    ? registro.telefoneResponsavel
    : registro.telefonePrincipal;
  const digitos = telefone.replace(/\D/g, "");

  if (digitos.length === 10 || digitos.length === 11) return `55${digitos}`;
  if (
    digitos.length >= 12 &&
    digitos.length <= 13 &&
    digitos.startsWith("55")
  ) {
    return digitos;
  }
  return null;
}

function nomeDestinatario(registro: RegistroInscricao): string {
  return String(registro.tipoInscricao).toLowerCase().includes("menor")
    ? registro.nomeResponsavel
    : registro.nomeAluno;
}

export function PainelFichas() {
  const [senha, setSenha] = useState("");
  const [autenticado, setAutenticado] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [origem, setOrigem] = useState<"google_sheets" | "local_dev" | null>(
    null
  );
  const [registros, setRegistros] = useState<RegistroInscricao[]>([]);

  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroTipo>("todos");
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set());
  const [visualizando, setVisualizando] = useState<RegistroInscricao | null>(
    null
  );
  const [loteImpressao, setLoteImpressao] = useState<RegistroInscricao[]>([]);
  const [mensagemInicio, setMensagemInicio] = useState("");
  const [mensagemInicioSalva, setMensagemInicioSalva] = useState("");
  const [salvandoMensagem, setSalvandoMensagem] = useState(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);
  const [mensagemStatus, setMensagemStatus] = useState<string | null>(null);
  const [indiceFilaMensagem, setIndiceFilaMensagem] = useState<number | null>(
    null
  );

  const destinatariosMensagem = useMemo(
    () =>
      registros.flatMap((registro) => {
        const telefone = obterTelefoneWhatsApp(registro);
        return telefone ? [{ registro, telefone }] : [];
      }),
    [registros]
  );
  const fichasSemTelefone = registros.length - destinatariosMensagem.length;

  async function carregarFichas(senhaParaUsar: string) {
    setCarregando(true);
    setErro(null);

    try {
      const res = await fetch("/api/inscricoes", {
        method: "GET",
        headers: {
          "x-admin-password": senhaParaUsar,
        },
        cache: "no-store",
      });

      const payload = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          sessionStorage.removeItem(SESSION_KEY);
          setAutenticado(false);
        }
        setErro(payload?.error || "Não foi possível carregar as fichas.");
        return;
      }

      sessionStorage.setItem(SESSION_KEY, senhaParaUsar);
      setSenha(senhaParaUsar);
      setAutenticado(true);
      setOrigem(payload.origem);
      setRegistros(payload.registros || []);
      await carregarMensagemInicio(senhaParaUsar);
    } catch {
      setErro("Erro de conexão ao consultar as fichas.");
    } finally {
      setCarregando(false);
    }
  }

  async function carregarMensagemInicio(senhaParaUsar: string) {
    setMensagemErro(null);
    try {
      const res = await fetch("/api/mensagem-inicio", {
        headers: { "x-admin-password": senhaParaUsar },
        cache: "no-store",
      });
      const payload = await res.json();
      if (!res.ok) {
        setMensagemErro(payload?.error || "Não foi possível carregar a mensagem.");
        return;
      }
      setMensagemInicio(payload.message);
      setMensagemInicioSalva(payload.message);
    } catch {
      setMensagemErro("Erro de conexão ao carregar a mensagem salva.");
    }
  }

  async function salvarMensagemInicio() {
    setSalvandoMensagem(true);
    setMensagemErro(null);
    setMensagemStatus(null);
    try {
      const res = await fetch("/api/mensagem-inicio", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": senha,
        },
        body: JSON.stringify({ message: mensagemInicio }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setMensagemErro(payload?.error || "Não foi possível salvar a mensagem.");
        return;
      }
      setMensagemInicioSalva(payload.message);
      setMensagemStatus("Mensagem salva com sucesso.");
    } catch {
      setMensagemErro("Erro de conexão ao salvar a mensagem.");
    } finally {
      setSalvandoMensagem(false);
    }
  }

  useEffect(() => {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) {
      carregarFichas(saved);
    }
  }, []);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!senha.trim()) {
      setErro("Informe a senha da coordenação.");
      return;
    }
    carregarFichas(senha.trim());
  }

  function handleSair() {
    sessionStorage.removeItem(SESSION_KEY);
    setAutenticado(false);
    setSenha("");
    setRegistros([]);
    setSelecionados(new Set());
    setVisualizando(null);
    setLoteImpressao([]);
    setMensagemInicio("");
    setMensagemInicioSalva("");
    setIndiceFilaMensagem(null);
  }

  function iniciarDisparoMensagem() {
    setMensagemStatus(null);
    setIndiceFilaMensagem(0);
  }

  function avancarFilaMensagem() {
    if (indiceFilaMensagem === null) return;
    const proximo = indiceFilaMensagem + 1;
    if (proximo >= destinatariosMensagem.length) {
      setMensagemStatus(
        "Fila concluída. Confirme no WhatsApp quais mensagens foram enviadas."
      );
      setIndiceFilaMensagem(destinatariosMensagem.length);
      return;
    }
    setIndiceFilaMensagem(proximo);
  }

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return registros.filter((r) => {
      if (filtro === "saude" && String(r.alertaSaude).toUpperCase() !== "SIM") {
        return false;
      }
      if (
        filtro === "acolhimento" &&
        String(r.alertaAcolhimento).toUpperCase() !== "SIM"
      ) {
        return false;
      }
      if (
        filtro === "menores" &&
        !String(r.tipoInscricao).toLowerCase().includes("menor")
      ) {
        return false;
      }
      if (
        filtro === "maiores" &&
        !String(r.tipoInscricao).toLowerCase().includes("maior")
      ) {
        return false;
      }

      if (!termo) return true;
      const haystack = [
        r.protocolo,
        r.nomeAluno,
        r.nomeResponsavel,
        r.telefonePrincipal,
        r.turma,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(termo);
    });
  }, [registros, busca, filtro]);

  const stats = useMemo(() => {
    let menores = 0;
    let saude = 0;
    let acolhimento = 0;
    for (const r of registros) {
      if (String(r.tipoInscricao).toLowerCase().includes("menor")) menores++;
      if (String(r.alertaSaude).toUpperCase() === "SIM") saude++;
      if (String(r.alertaAcolhimento).toUpperCase() === "SIM") acolhimento++;
    }
    return { total: registros.length, menores, saude, acolhimento };
  }, [registros]);

  function toggleSelecionado(protocolo: string) {
    setSelecionados((prev) => {
      const next = new Set(prev);
      if (next.has(protocolo)) next.delete(protocolo);
      else next.add(protocolo);
      return next;
    });
  }

  function selecionarTodosVisiveis() {
    setSelecionados(new Set(filtrados.map((r) => r.protocolo)));
  }

  function limparSelecao() {
    setSelecionados(new Set());
  }

  function dispararImpressao(lista: RegistroInscricao[]) {
    if (lista.length === 0) return;
    setLoteImpressao(lista);
    setTimeout(() => {
      window.print();
    }, 120);
  }

  function imprimirSelecionados() {
    const lista = registros.filter((r) => selecionados.has(r.protocolo));
    dispararImpressao(lista);
  }

  if (!autenticado) {
    return (
      <div className="mx-auto max-w-md py-8">
        <div className="rounded-2xl border border-[#e2e2df] bg-white p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#111111] text-white">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#c81e2b]">
                Acesso Restrito • Equipe
              </p>
              <h2 className="text-lg font-bold text-[#111111]">
                Arquivo Físico e Impressão
              </h2>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#5c636e] leading-relaxed">
            Como as fichas contêm informações confidenciais de saúde e
            acolhimento, informe a senha da coordenação do{" "}
            <strong className="text-[#111111]">{PROJETO_CONFIG.nome}</strong>{" "}
            para visualizar e imprimir os cadastros.
          </p>

          {erro && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#c81e2b]/30 bg-red-50 p-3 text-xs font-medium text-[#8a121c]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#c81e2b]" />
              <span>{erro}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="senha-admin"
                className="block text-sm font-semibold text-[#111111]"
              >
                Senha da coordenação
              </label>
              <input
                id="senha-admin"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite a senha configurada"
                className="w-full rounded-lg border border-[#d4d4d0] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111]/15"
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={carregando}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#111111] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#2a2a2a] disabled:opacity-60 cursor-pointer"
            >
              {carregando ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Validando acesso...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Entrar no painel de fichas
                </>
              )}
            </button>
          </form>

          <div className="border-t border-[#e2e2df] pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c636e] hover:text-[#111111]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar para o formulário de inscrição
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* ================= INTERFACE DE TELA (OCULTA NA IMPRESSÃO) ================= */}
      <div className="no-print space-y-6">
        {/* Barra superior de ações */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d0] bg-white px-3 py-2 text-xs font-semibold text-[#111111] hover:border-[#111111]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Formulário
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#e2e2df] px-3 py-2 text-xs font-medium text-[#5c636e]">
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
              {origem === "google_sheets"
                ? "Conectado à Planilha Google"
                : "Modo teste local (data/inscricoes-local.json)"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => carregarFichas(senha)}
              disabled={carregando}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d0] bg-white px-3 py-2 text-xs font-semibold text-[#111111] hover:border-[#111111] cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${carregando ? "animate-spin" : ""}`}
              />
              Atualizar
            </button>
            <button
              type="button"
              onClick={handleSair}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d0] bg-white px-3 py-2 text-xs font-semibold text-[#5c636e] hover:border-[#c81e2b] hover:text-[#c81e2b] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
          </div>
        </div>

        {/* Cards de resumo */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#e2e2df] bg-white p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5c636e]">
              Total de Fichas
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#111111]">
              {stats.total}
            </p>
          </div>
          <div className="rounded-xl border border-[#e2e2df] bg-white p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5c636e]">
              Menores de 18
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#111111]">
              {stats.menores}
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#991b1b]">
              Atenção Saúde
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#c81e2b]">
              {stats.saude}
            </p>
          </div>
          <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-900">
              Acolhimento
            </p>
            <p className="mt-1 text-2xl font-extrabold text-sky-800">
              {stats.acolhimento}
            </p>
          </div>
        </div>

        <section className="rounded-2xl border border-[#e2e2df] bg-white p-4 shadow-xs space-y-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#111111]">
                Mensagem sobre o início do projeto
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5c636e]">
                O texto fica salvo na Planilha Google. Para menores, a conversa
                será com o responsável; para maiores, com o aluno. O WhatsApp
                exige confirmar o envio em cada conversa.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="mensagem-inicio"
              className="block text-xs font-semibold text-[#111111]"
            >
              Texto da mensagem ({mensagemInicio.length}/{MAX_MESSAGE_LENGTH})
            </label>
            <textarea
              id="mensagem-inicio"
              value={mensagemInicio}
              onChange={(event) => {
                setMensagemInicio(event.target.value);
                setMensagemErro(null);
                setMensagemStatus(null);
                setIndiceFilaMensagem(null);
              }}
              maxLength={MAX_MESSAGE_LENGTH}
              rows={5}
              placeholder="Digite aqui o aviso sobre o início do projeto..."
              className="w-full resize-y rounded-lg border border-[#d4d4d0] bg-white px-3.5 py-3 text-sm text-[#111111] placeholder:text-[#8a9099] focus:border-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111]/15"
            />
          </div>

          {mensagemErro && (
            <p role="alert" className="text-xs font-medium text-[#a11520]">
              {mensagemErro}
            </p>
          )}
          {mensagemStatus && (
            <p role="status" className="text-xs font-medium text-emerald-800">
              {mensagemStatus}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={salvarMensagemInicio}
              disabled={
                salvandoMensagem ||
                mensagemInicio.length > MAX_MESSAGE_LENGTH ||
                mensagemInicio === mensagemInicioSalva
              }
              className="inline-flex items-center gap-2 rounded-lg border border-[#d4d4d0] bg-white px-3.5 py-2.5 text-xs font-bold text-[#111111] hover:border-[#111111] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {salvandoMensagem ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Salvar mensagem
            </button>
            <button
              type="button"
              onClick={iniciarDisparoMensagem}
              disabled={
                !mensagemInicioSalva.trim() ||
                mensagemInicio !== mensagemInicioSalva ||
                destinatariosMensagem.length === 0
              }
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-[#d4d4d0] disabled:text-[#7c828a]"
            >
              <Send className="h-4 w-4" />
              Disparar para todos ({destinatariosMensagem.length})
            </button>
            {mensagemInicio !== mensagemInicioSalva && (
              <span className="text-xs text-amber-800">
                Salve o texto antes de iniciar o disparo.
              </span>
            )}
          </div>

          {fichasSemTelefone > 0 && (
            <p className="text-xs text-amber-800">
              {fichasSemTelefone} ficha(s) sem telefone válido do destinatário
              serão ignoradas.
            </p>
          )}

          {indiceFilaMensagem !== null &&
            indiceFilaMensagem < destinatariosMensagem.length && (
              <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-bold text-emerald-950">
                    Contato {indiceFilaMensagem + 1} de{" "}
                    {destinatariosMensagem.length}:{" "}
                    {nomeDestinatario(
                      destinatariosMensagem[indiceFilaMensagem].registro
                    )}
                  </p>
                  <p className="mt-1 text-xs text-emerald-900">
                    Abra a conversa, confirme o envio no WhatsApp e depois
                    avance para o próximo contato.
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <a
                    href={`https://wa.me/${destinatariosMensagem[indiceFilaMensagem].telefone}?text=${encodeURIComponent(mensagemInicioSalva)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      setMensagemStatus(
                        "Conversa aberta. Confirme o envio no WhatsApp antes de avançar."
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Abrir WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={avancarFilaMensagem}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-white px-3.5 py-2.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                  >
                    Próximo
                  </button>
                </div>
              </div>
            )}
        </section>

        {erro && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[#c81e2b]/30 bg-red-50 p-4 text-sm text-[#8a121c]"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#c81e2b]" />
            <span>{erro}</span>
          </div>
        )}

        {/* Busca, filtros e impressão em lote */}
        <div className="rounded-2xl border border-[#e2e2df] bg-white p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a9099]" />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por nome do aluno, responsável, protocolo ou telefone..."
                className="w-full rounded-lg border border-[#d4d4d0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#111111] placeholder:text-[#8a9099] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={imprimirSelecionados}
              disabled={selecionados.size === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c81e2b] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#a11520] disabled:bg-[#d4d4d0] disabled:text-[#7c828a] cursor-pointer disabled:cursor-not-allowed"
            >
              <Printer className="h-4 w-4" />
              Imprimir selecionadas ({selecionados.size})
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f0f0ec] pt-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "todos", label: "Todas" },
                  { id: "saude", label: "Atenção Saúde" },
                  { id: "acolhimento", label: "Acolhimento" },
                  { id: "menores", label: "Menores" },
                  { id: "maiores", label: "Maiores" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFiltro(item.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    filtro === item.id
                      ? "bg-[#111111] text-white"
                      : "bg-[#f4f4f2] text-[#5c636e] hover:bg-[#e8e8e4] hover:text-[#111111]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={selecionarTodosVisiveis}
                className="font-semibold text-[#111111] hover:underline cursor-pointer"
              >
                Selecionar visíveis ({filtrados.length})
              </button>
              {selecionados.size > 0 && (
                <button
                  type="button"
                  onClick={limparSelecao}
                  className="font-semibold text-[#5c636e] hover:text-[#c81e2b] cursor-pointer"
                >
                  Limpar seleção
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Lista de fichas */}
        {filtrados.length === 0 ? (
          <div className="rounded-2xl border border-[#e2e2df] bg-white p-10 text-center space-y-2">
            <Users className="mx-auto h-8 w-8 text-[#a8a8a3]" />
            <p className="text-sm font-bold text-[#111111]">
              Nenhuma ficha encontrada
            </p>
            <p className="text-xs text-[#5c636e]">
              {registros.length === 0
                ? "Ainda não há inscrições registradas na planilha."
                : "Tente limpar o campo de busca ou mudar o filtro selecionado."}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtrados.map((reg) => {
              const marcado = selecionados.has(reg.protocolo);
              const temSaude = String(reg.alertaSaude).toUpperCase() === "SIM";
              const temAcolhimento =
                String(reg.alertaAcolhimento).toUpperCase() === "SIM";
              const ehMenor = String(reg.tipoInscricao)
                .toLowerCase()
                .includes("menor");

              return (
                <div
                  key={reg.protocolo}
                  className={`rounded-xl border bg-white p-4 transition-all ${
                    marcado
                      ? "border-[#111111] ring-1 ring-[#111111]"
                      : "border-[#e2e2df] hover:border-[#b8b8b2]"
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleSelecionado(reg.protocolo)}
                        aria-label={`Selecionar ficha de ${reg.nomeAluno}`}
                        className="mt-0.5 text-[#111111] cursor-pointer"
                      >
                        {marcado ? (
                          <CheckSquare className="h-5 w-5 text-[#c81e2b]" />
                        ) : (
                          <Square className="h-5 w-5 text-[#9ca3af]" />
                        )}
                      </button>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-[#111111]">
                            {reg.nomeAluno}
                          </h3>
                          <span className="font-mono text-[11px] font-semibold text-[#5c636e]">
                            {reg.protocolo}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              ehMenor
                                ? "bg-amber-100 text-amber-900"
                                : "bg-emerald-100 text-emerald-900"
                            }`}
                          >
                            {reg.idade} anos • {reg.tipoInscricao}
                          </span>
                          {temSaude && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-[#991b1b]">
                              <ShieldAlert className="h-3 w-3" />
                              Saúde
                            </span>
                          )}
                          {temAcolhimento && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                              <HeartHandshake className="h-3 w-3" />
                              Acolhimento
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#5c636e]">
                          {reg.turma} • WhatsApp: {reg.telefonePrincipal}
                          {ehMenor && reg.nomeResponsavel
                            ? ` • Resp.: ${reg.nomeResponsavel}`
                            : ""}
                          {reg.dataHora ? ` • ${reg.dataHora}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 pl-8 sm:pl-0">
                      <button
                        type="button"
                        onClick={() => setVisualizando(reg)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d0] bg-white px-3 py-2 text-xs font-semibold text-[#111111] hover:border-[#111111] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Visualizar
                      </button>
                      <button
                        type="button"
                        onClick={() => dispararImpressao([reg])}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-3 py-2 text-xs font-semibold text-white hover:bg-[#2a2a2a] cursor-pointer"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Imprimir A4
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal de pré-visualização da Ficha A4 */}
        {visualizando && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
            <div className="relative my-8 w-full max-w-4xl rounded-2xl bg-[#f6f6f4] shadow-2xl overflow-hidden">
              <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e2df] bg-[#111111] px-5 py-3.5 text-white">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#c81e2b]">
                    Prévia para Arquivo Físico (A4)
                  </p>
                  <p className="text-sm font-bold">
                    {visualizando.nomeAluno} — {visualizando.protocolo}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => dispararImpressao([visualizando])}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#c81e2b] px-4 py-2 text-xs font-bold text-white hover:bg-[#a11520] cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Imprimir esta Ficha (A4)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualizando(null)}
                    aria-label="Fechar prévia"
                    className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="max-h-[78vh] overflow-y-auto p-4 sm:p-6">
                <div className="mx-auto max-w-[210mm] rounded-lg border border-[#d4d4d0] bg-white shadow-sm overflow-hidden">
                  <FichaImpressaoA4 registro={visualizando} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= ÁREA DE IMPRESSÃO A4 (INDIVIDUAL OU LOTE) ================= */}
      <div className="hidden print:block">
        {loteImpressao.map((reg, index) => (
          <FichaImpressaoA4
            key={`${reg.protocolo}-${index}`}
            registro={reg}
            quebrarPaginaApos={index < loteImpressao.length - 1}
          />
        ))}
      </div>
    </>
  );
}
