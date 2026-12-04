import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  avaliarAlertasSaude,
  calcularIdade,
  formatarDataBR,
  inscricaoSchema,
  resumirAutorizacaoImagem,
  type InscricaoFormData,
} from "@/lib/schema";

function gerarProtocolo(): string {
  const ano = new Date().getFullYear();
  const aleatorio = Math.floor(1000 + Math.random() * 9000);
  const sufixo = Date.now().toString(36).slice(-2).toUpperCase();
  return `BC-${ano}-${aleatorio}${sufixo}`;
}

function formatarDataHoraBrasilia(): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date());
}

function formatarSimNao(valor: "sim" | "nao", detalhes?: string): string {
  if (valor === "nao") return "Não";
  return detalhes && detalhes.trim() ? `Sim — ${detalhes.trim()}` : "Sim";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = inscricaoSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof InscricaoFormData, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof InscricaoFormData | undefined;
        if (key && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }

      return NextResponse.json(
        {
          ok: false,
          error: "Verifique os campos obrigatórios antes de enviar.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const idade = calcularIdade(data.dataNascimento) ?? 0;
    const ehMenor = idade < 18;
    const tipoInscricao = ehMenor ? "Menor de idade" : "Maior de idade";
    const alertas = avaliarAlertasSaude(data);
    const autorizacaoImagem = resumirAutorizacaoImagem(data);
    const protocolo = gerarProtocolo();
    const dataHora = formatarDataHoraBrasilia();

    const registroPlanilha = {
      protocolo,
      dataHora,
      tipoInscricao,
      nomeAluno: data.nomeAluno,
      dataNascimento: formatarDataBR(data.dataNascimento),
      idade,
      cpfAluno: data.cpfAluno || "",
      telefonePrincipal: data.telefonePrincipal,
      email: data.email || "",
      endereco: data.endereco,
      experiencia: data.experiencia,
      faixaAtual: data.faixaAtual,
      turma: data.turma,

      nomeResponsavel: ehMenor ? data.nomeResponsavel : "",
      parentescoResponsavel: ehMenor ? data.parentescoResponsavel : "",
      cpfResponsavel: ehMenor ? data.cpfResponsavel : "",
      telefoneResponsavel: ehMenor ? data.telefoneResponsavel : "",
      pessoasAutorizadasBuscar: ehMenor ? data.pessoasAutorizadasBuscar : "",

      emergenciaNome: data.emergenciaNome,
      emergenciaParentesco: data.emergenciaParentesco,
      emergenciaTelefone: data.emergenciaTelefone,

      alertaSaude: alertas.alertaClinico ? "SIM" : "NÃO",
      alertaAcolhimento: alertas.necessitaAcolhimento ? "SIM" : "NÃO",
      condicaoSaude: formatarSimNao(
        data.possuiCondicaoSaude,
        data.condicaoSaudeDetalhes
      ),
      medicamentos: formatarSimNao(
        data.usaMedicamentos,
        data.medicamentosDetalhes
      ),
      lesoesCrises: formatarSimNao(
        data.historicoLesoesCrises,
        data.lesoesCrisesDetalhes
      ),
      sintomasCardiacos: formatarSimNao(
        data.sintomasCardiacos,
        data.sintomasCardiacosDetalhes
      ),
      apoioAdaptacao: formatarSimNao(
        data.necessitaApoioAdaptacao,
        data.apoioAdaptacaoDetalhes
      ),
      sensibilidadeEstimulos: formatarSimNao(
        data.sensibilidadeEstimulos,
        data.sensibilidadeEstimulosDetalhes
      ),
      comoAcolherDesconforto: data.comoAcolherDesconforto || "",
      outrasRecomendacoesSeguranca: data.outrasRecomendacoesSeguranca || "",

      aceiteSaude: data.aceiteVeracidadeSaude ? "Sim" : "Não",
      aceiteTermoParticipacao: data.aceiteTermoParticipacao ? "Sim" : "Não",
      aceiteRegulamento: data.aceiteRegulamento ? "Sim" : "Não",
      autorizacaoImagem,
      nomeAssinatura: data.nomeAssinatura,
    };

    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
    const secretToken = process.env.GOOGLE_SHEETS_SECRET_TOKEN?.trim() || "";

    let modoDestino: "google_sheets" | "local_dev" = "google_sheets";

    if (webhookUrl) {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          secretToken,
          ...registroPlanilha,
        }),
        redirect: "follow",
        cache: "no-store",
      });

      const responseText = await response.text();
      if (!response.ok) {
        console.error(
          "[Bom Combate] Erro HTTP ao enviar para Google Sheets:",
          response.status,
          responseText
        );
        return NextResponse.json(
          {
            ok: false,
            error:
              "Não foi possível salvar na Planilha do Google no momento. Tente novamente em instantes.",
          },
          { status: 502 }
        );
      }

      // Valida resposta JSON do Apps Script quando disponível
      try {
        const parsedResponse = JSON.parse(responseText);
        if (parsedResponse && parsedResponse.ok === false) {
          console.error(
            "[Bom Combate] Google Apps Script recusou envio:",
            parsedResponse
          );
          return NextResponse.json(
            {
              ok: false,
              error:
                parsedResponse.error ||
                "A Planilha do Google recusou o registro. Verifique a configuração do token/script.",
            },
            { status: 502 }
          );
        }
      } catch {
        // Alguns redirecionamentos do Google Apps Script podem retornar texto simples
      }
    } else {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          {
            ok: false,
            error:
              "A integração com a Planilha do Google ainda não foi configurada no servidor (GOOGLE_SHEETS_WEBHOOK_URL).",
          },
          { status: 503 }
        );
      }

      // Modo de teste local em desenvolvimento (salva em data/inscricoes-local.json)
      modoDestino = "local_dev";
      const dataDir = path.join(process.cwd(), "data");
      const filePath = path.join(dataDir, "inscricoes-local.json");
      await mkdir(dataDir, { recursive: true });

      let existentes: unknown[] = [];
      try {
        const content = await readFile(filePath, "utf-8");
        const parsedJson = JSON.parse(content);
        if (Array.isArray(parsedJson)) existentes = parsedJson;
      } catch {
        existentes = [];
      }

      existentes.push(registroPlanilha);
      await writeFile(filePath, JSON.stringify(existentes, null, 2), "utf-8");
    }

    return NextResponse.json({
      ok: true,
      receipt: {
        protocolo,
        dataHora,
        nomeAluno: data.nomeAluno,
        idade,
        tipoInscricao,
        turma: data.turma,
        nomeResponsavel: ehMenor ? data.nomeResponsavel : undefined,
        alertaClinico: alertas.alertaClinico,
        necessitaAcolhimento: alertas.necessitaAcolhimento,
        autorizacaoImagem,
        modoDestino,
        registro: registroPlanilha,
      },
    });
  } catch (error) {
    console.error("[Bom Combate] Erro inesperado na rota /api/inscricao:", error);
    return NextResponse.json(
      {
        ok: false,
        error: "Erro interno ao processar a inscrição. Tente novamente.",
      },
      { status: 500 }
    );
  }
}
