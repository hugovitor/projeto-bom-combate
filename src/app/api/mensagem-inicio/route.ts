import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const LOCAL_FILE = path.join(process.cwd(), "data", "mensagem-inicio-local.json");
const MAX_MESSAGE_LENGTH = 5000;

function getExpectedAdminPassword(): string | null {
  const configured = process.env.ADMIN_PASSWORD?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV !== "production") return "bomcombate";
  return null;
}

function isAuthorized(request: Request): boolean {
  const expectedPassword = getExpectedAdminPassword();
  return Boolean(
    expectedPassword &&
      request.headers.get("x-admin-password")?.trim() === expectedPassword
  );
}

function localStorageUnavailable() {
  return NextResponse.json(
    {
      ok: false,
      error:
        "GOOGLE_SHEETS_WEBHOOK_URL precisa estar configurada para salvar a mensagem em produção.",
    },
    { status: 503 }
  );
}

export async function GET(request: Request) {
  if (!getExpectedAdminPassword()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "A variável ADMIN_PASSWORD precisa estar configurada no servidor.",
      },
      { status: 503 }
    );
  }
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { ok: false, error: "Senha da coordenação inválida." },
      { status: 401 }
    );
  }

  try {
    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
    const secretToken = process.env.GOOGLE_SHEETS_SECRET_TOKEN?.trim() || "";

    if (webhookUrl) {
      const url = new URL(webhookUrl);
      url.searchParams.set("action", "mensagemInicio");
      url.searchParams.set("_", Date.now().toString());
      if (secretToken) url.searchParams.set("secretToken", secretToken);

      const response = await fetch(url.toString(), {
        method: "GET",
        redirect: "follow",
        cache: "no-store",
      });
      if (!response.ok) {
        return NextResponse.json(
          { ok: false, error: "Não foi possível carregar a mensagem salva." },
          { status: 502 }
        );
      }

      const payload = await response.json();
      if (payload?.ok === false || typeof payload?.message !== "string") {
        return NextResponse.json(
          {
            ok: false,
            error: payload?.error || "Resposta inesperada da Planilha Google.",
          },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, message: payload.message });
    }

    if (process.env.NODE_ENV === "production") return localStorageUnavailable();

    try {
      const content = await readFile(LOCAL_FILE, "utf-8");
      const payload: unknown = JSON.parse(content);
      if (
        typeof payload !== "object" ||
        payload === null ||
        !("message" in payload) ||
        typeof payload.message !== "string"
      ) {
        throw new Error("Arquivo local da mensagem possui formato inválido.");
      }
      return NextResponse.json({ ok: true, message: payload.message });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "ENOENT"
      ) {
        return NextResponse.json({ ok: true, message: "" });
      }
      throw error;
    }
  } catch (error) {
    console.error("[Bom Combate] Erro ao carregar mensagem de início:", error);
    return NextResponse.json(
      { ok: false, error: "Erro interno ao carregar a mensagem salva." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  if (!getExpectedAdminPassword()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "A variável ADMIN_PASSWORD precisa estar configurada no servidor.",
      },
      { status: 503 }
    );
  }
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { ok: false, error: "Senha da coordenação inválida." },
      { status: 401 }
    );
  }

  try {
    const body: unknown = await request.json();
    if (
      typeof body !== "object" ||
      body === null ||
      !("message" in body) ||
      typeof body.message !== "string" ||
      body.message.length > MAX_MESSAGE_LENGTH
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: `Informe uma mensagem com até ${MAX_MESSAGE_LENGTH} caracteres.`,
        },
        { status: 400 }
      );
    }

    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
    const secretToken = process.env.GOOGLE_SHEETS_SECRET_TOKEN?.trim() || "";

    if (webhookUrl) {
      const url = new URL(webhookUrl);
      url.searchParams.set("action", "salvarMensagemInicio");

      let response: Response;
      try {
        response = await fetch(url.toString(), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "salvarMensagemInicio",
            secretToken,
            message: body.message,
          }),
          redirect: "follow",
          cache: "no-store",
        });
      } catch (error) {
        console.error("[Bom Combate] Erro de rede ao salvar mensagem:", error);
        return NextResponse.json(
          {
            ok: false,
            error:
              "Não foi possível conectar ao Apps Script. Verifique GOOGLE_SHEETS_WEBHOOK_URL e tente novamente.",
          },
          { status: 502 }
        );
      }

      let payload: { ok?: boolean; error?: string } | null = null;
      try {
        payload = await response.json();
      } catch {
        return NextResponse.json(
          {
            ok: false,
            error:
              "O Apps Script respondeu em formato inválido. Publique uma nova versão do arquivo Code.gs.",
          },
          { status: 502 }
        );
      }
      if (!response.ok || payload?.ok !== true) {
        return NextResponse.json(
          {
            ok: false,
            error:
              payload?.error || "Não foi possível salvar na Planilha Google.",
          },
          { status: 502 }
        );
      }

      const verificationUrl = new URL(webhookUrl);
      verificationUrl.searchParams.set("action", "mensagemInicio");
      verificationUrl.searchParams.set("_", Date.now().toString());
      if (secretToken) {
        verificationUrl.searchParams.set("secretToken", secretToken);
      }

      const verificationResponse = await fetch(verificationUrl.toString(), {
        method: "GET",
        redirect: "follow",
        cache: "no-store",
      });
      if (!verificationResponse.ok) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "A planilha recebeu o pedido, mas não foi possível confirmar a mensagem salva.",
          },
          { status: 502 }
        );
      }

      let verificationPayload: { ok?: boolean; message?: unknown; error?: string };
      try {
        verificationPayload = await verificationResponse.json();
      } catch {
        return NextResponse.json(
          {
            ok: false,
            error:
              "A resposta da Planilha Google não permitiu confirmar a mensagem salva. Verifique a implantação do Apps Script.",
          },
          { status: 502 }
        );
      }

      if (
        verificationPayload.ok === false
      ) {
        return NextResponse.json(
          {
            ok: false,
            error:
              verificationPayload.error ||
              "A Planilha Google recusou a leitura de confirmação. Verifique o token e a implantação do Apps Script.",
          },
          { status: 502 }
        );
      }

      if (typeof verificationPayload.message !== "string") {
        return NextResponse.json(
          {
            ok: false,
            error:
              "O Apps Script não reconheceu a consulta da mensagem. Publique uma nova implantação do arquivo Code.gs e tente novamente.",
          },
          { status: 502 }
        );
      }

      if (verificationPayload.message !== body.message) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "A planilha retornou um texto diferente do enviado. Verifique se a aba Configuracao contém a chave mensagemInicio e publique a versão atual do Apps Script.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true, message: body.message });
    }

    if (process.env.NODE_ENV === "production") return localStorageUnavailable();

    await mkdir(path.dirname(LOCAL_FILE), { recursive: true });
    await writeFile(
      LOCAL_FILE,
      JSON.stringify({ message: body.message }, null, 2),
      "utf-8"
    );
    return NextResponse.json({ ok: true, message: body.message });
  } catch (error) {
    console.error("[Bom Combate] Erro ao salvar mensagem de início:", error);
    return NextResponse.json(
      { ok: false, error: "Erro interno ao salvar a mensagem." },
      { status: 500 }
    );
  }
}
