import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { RegistroInscricao } from "@/lib/registro";

function getExpectedAdminPassword(): string | null {
  const configured = process.env.ADMIN_PASSWORD?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV !== "production") {
    return "bomcombate";
  }
  return null;
}

export async function GET(request: Request) {
  try {
    const expectedPassword = getExpectedAdminPassword();
    if (!expectedPassword) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "A variável ADMIN_PASSWORD precisa estar configurada no servidor para acessar as fichas confidenciais.",
        },
        { status: 503 }
      );
    }

    const providedPassword =
      request.headers.get("x-admin-password")?.trim() || "";

    if (!providedPassword || providedPassword !== expectedPassword) {
      return NextResponse.json(
        {
          ok: false,
          error: "Senha da coordenação inválida.",
        },
        { status: 401 }
      );
    }

    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
    const secretToken = process.env.GOOGLE_SHEETS_SECRET_TOKEN?.trim() || "";

    if (webhookUrl) {
      const url = new URL(webhookUrl);
      url.searchParams.set("action", "listar");
      if (secretToken) {
        url.searchParams.set("secretToken", secretToken);
      }

      const response = await fetch(url.toString(), {
        method: "GET",
        redirect: "follow",
        cache: "no-store",
      });

      const text = await response.text();
      if (!response.ok) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Não foi possível consultar a Planilha do Google. Verifique se a implantação do Apps Script está atualizada.",
          },
          { status: 502 }
        );
      }

      let parsed: { ok?: boolean; registros?: RegistroInscricao[]; error?: string };
      try {
        parsed = JSON.parse(text);
      } catch {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Resposta inesperada do Google Apps Script. Faça uma nova versão da implantação (Implantar > Gerenciar implantações).",
          },
          { status: 502 }
        );
      }

      if (parsed.ok === false) {
        return NextResponse.json(
          {
            ok: false,
            error: parsed.error || "A Planilha Google recusou a consulta.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        origem: "google_sheets",
        registros: Array.isArray(parsed.registros) ? parsed.registros : [],
      });
    }

    // Sem webhook configurado: modo de teste local em desenvolvimento
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        {
          ok: false,
          error:
            "GOOGLE_SHEETS_WEBHOOK_URL ainda não está configurada no servidor.",
        },
        { status: 503 }
      );
    }

    const filePath = path.join(process.cwd(), "data", "inscricoes-local.json");
    let registros: RegistroInscricao[] = [];
    try {
      const content = await readFile(filePath, "utf-8");
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        registros = [...parsed].reverse();
      }
    } catch {
      registros = [];
    }

    return NextResponse.json({
      ok: true,
      origem: "local_dev",
      registros,
    });
  } catch (error) {
    console.error("[Bom Combate] Erro ao listar fichas:", error);
    return NextResponse.json(
      {
        ok: false,
        error: "Erro interno ao buscar as fichas de inscrição.",
      },
      { status: 500 }
    );
  }
}
