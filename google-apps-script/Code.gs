/**
 * PROJETO SOCIAL BOM COMBATE — ADMIG VICENTE PIRES (2 Timóteo 4:7)
 * Script Google Apps Script para receber as inscrições do site e salvar na Planilha do Google.
 *
 * COMO INSTALAR:
 * 1. Crie uma nova Planilha no Google Sheets (ex.: "Projeto Bom Combate - Inscrições").
 * 2. No menu superior, clique em: Extensões > Apps Script.
 * 3. Apague o código padrão e cole TODO este arquivo.
 * 4. (Opcional) Defina uma senha em SECRET_TOKEN abaixo e coloque a mesma no .env.local do site.
 * 5. Salve o projeto (Ctrl+S).
 * 6. (Opcional) Selecione a função "configurarPlanilha" no topo e clique em Executar para já criar as colunas formatadas.
 * 7. Clique em: Implantar > Nova implantação > Tipo: App da Web.
 *    - Executar como: Eu (sua conta Google)
 *    - Quem pode acessar: Qualquer pessoa
 * 8. Clique em Implantar, autorize o acesso e copie a "URL do app da Web".
 * 9. Cole essa URL na variável GOOGLE_SHEETS_WEBHOOK_URL do seu arquivo .env.local (e na Vercel).
 */

const SHEET_NAME = "Inscricoes";

// Opcional: se preencher aqui, configure exatamente o mesmo valor em GOOGLE_SHEETS_SECRET_TOKEN no Next.js
const SECRET_TOKEN = "";

const HEADERS = [
  "Protocolo",
  "Data/Hora (Brasília)",
  "Tipo (Maior/Menor)",
  "Nome Completo do Aluno",
  "Data de Nascimento",
  "Idade",
  "CPF do Aluno",
  "Telefone Principal (WhatsApp)",
  "E-mail",
  "Endereço",
  "Experiência",
  "Faixa Atual",
  "Turma",
  "Responsável Legal",
  "Parentesco",
  "CPF do Responsável",
  "Telefone do Responsável",
  "Pessoas Autorizadas a Buscar",
  "Emergência - Nome",
  "Emergência - Parentesco",
  "Emergência - Telefone",
  "ALERTA SAÚDE",
  "ALERTA ACOLHIMENTO",
  "Condição de Saúde / Alergia / Restrição",
  "Medicamentos / Orientações Médicas",
  "Lesões / Cirurgias / Desmaios / Respiratório",
  "Sintomas Cardíacos / Pressão Alta",
  "Apoio ou Adaptação",
  "Sensibilidade a Sons / Toque / Estímulos",
  "Como Acolher Desconforto",
  "Outras Recomendações de Segurança",
  "Aceite Saúde",
  "Aceite Termo de Participação",
  "Aceite Regulamento",
  "Autorização de Imagem",
  "Assinatura Digital (Nome)",
];

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange
      .setBackground("#111111")
      .setFontColor("#FFFFFF")
      .setFontWeight("bold")
      .setWrap(true)
      .setVerticalAlignment("middle");

    // Destaca em vermelho institucional as colunas de alerta
    sheet.getRange(1, 22, 1, 2).setBackground("#C81E2B");

    sheet.setRowHeight(1, 36);
    sheet.setFrozenRows(1);

    // Cria filtro automático na primeira linha
    if (!sheet.getFilter()) {
      headerRange.createFilter();
    }
  }

  return sheet;
}

/**
 * Função auxiliar: você pode executar manualmente uma vez no editor do Apps Script
 * para já deixar a aba "Inscricoes" criada e formatada antes da primeira inscrição.
 */
function configurarPlanilha() {
  const sheet = getOrCreateSheet();
  sheet.autoResizeColumns(1, HEADERS.length);
}

const FIELD_KEYS = [
  "protocolo",
  "dataHora",
  "tipoInscricao",
  "nomeAluno",
  "dataNascimento",
  "idade",
  "cpfAluno",
  "telefonePrincipal",
  "email",
  "endereco",
  "experiencia",
  "faixaAtual",
  "turma",
  "nomeResponsavel",
  "parentescoResponsavel",
  "cpfResponsavel",
  "telefoneResponsavel",
  "pessoasAutorizadasBuscar",
  "emergenciaNome",
  "emergenciaParentesco",
  "emergenciaTelefone",
  "alertaSaude",
  "alertaAcolhimento",
  "condicaoSaude",
  "medicamentos",
  "lesoesCrises",
  "sintomasCardiacos",
  "apoioAdaptacao",
  "sensibilidadeEstimulos",
  "comoAcolherDesconforto",
  "outrasRecomendacoesSeguranca",
  "aceiteSaude",
  "aceiteTermoParticipacao",
  "aceiteRegulamento",
  "autorizacaoImagem",
  "nomeAssinatura",
];

function doGet(e) {
  const params = (e && e.parameter) || {};

  if (params.action === "mensagemInicio") {
    if (SECRET_TOKEN && params.secretToken !== SECRET_TOKEN) {
      return jsonResponse({
        ok: false,
        error: "Token de autenticação inválido.",
      });
    }

    return jsonResponse({ ok: true, message: getMessageInicio() });
  }

  if (params.action === "listar") {
    if (SECRET_TOKEN && params.secretToken !== SECRET_TOKEN) {
      return jsonResponse({
        ok: false,
        error: "Token de autenticação inválido.",
      });
    }

    const sheet = getOrCreateSheet();
    const lastRow = sheet.getLastRow();

    if (lastRow <= 1) {
      return jsonResponse({ ok: true, registros: [] });
    }

    const values = sheet
      .getRange(2, 1, lastRow - 1, FIELD_KEYS.length)
      .getDisplayValues();

    const registros = [];
    for (let i = values.length - 1; i >= 0; i--) {
      const row = values[i];
      if (!row[0] && !row[3]) continue;
      const item = {};
      for (let j = 0; j < FIELD_KEYS.length; j++) {
        item[FIELD_KEYS[j]] = row[j] || "";
      }
      registros.push(item);
    }

    return jsonResponse({ ok: true, registros: registros });
  }

  return jsonResponse({
    ok: true,
    service: "Projeto Social Bom Combate - Webhook Google Sheets",
    status: "online",
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(15000);

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: "Corpo da requisição vazio." });
    }

    const data = JSON.parse(e.postData.contents);

    if (SECRET_TOKEN && data.secretToken !== SECRET_TOKEN) {
      return jsonResponse({
        ok: false,
        error: "Token de autenticação inválido.",
      });
    }

    const params = (e && e.parameter) || {};
    const action = data.action || params.action;
    if (action === "salvarMensagemInicio") {
      if (typeof data.message !== "string" || data.message.length > 5000) {
        return jsonResponse({
          ok: false,
          error: "A mensagem deve ter até 5000 caracteres.",
        });
      }

      saveMessageInicio(data.message);
      return jsonResponse({ ok: true });
    }

    const sheet = getOrCreateSheet();

    const row = [
      data.protocolo || "",
      data.dataHora || "",
      data.tipoInscricao || "",
      data.nomeAluno || "",
      data.dataNascimento || "",
      data.idade || "",
      data.cpfAluno || "",
      data.telefonePrincipal || "",
      data.email || "",
      data.endereco || "",
      data.experiencia || "",
      data.faixaAtual || "",
      data.turma || "",
      data.nomeResponsavel || "",
      data.parentescoResponsavel || "",
      data.cpfResponsavel || "",
      data.telefoneResponsavel || "",
      data.pessoasAutorizadasBuscar || "",
      data.emergenciaNome || "",
      data.emergenciaParentesco || "",
      data.emergenciaTelefone || "",
      data.alertaSaude || "NÃO",
      data.alertaAcolhimento || "NÃO",
      data.condicaoSaude || "",
      data.medicamentos || "",
      data.lesoesCrises || "",
      data.sintomasCardiacos || "",
      data.apoioAdaptacao || "",
      data.sensibilidadeEstimulos || "",
      data.comoAcolherDesconforto || "",
      data.outrasRecomendacoesSeguranca || "",
      data.aceiteSaude || "",
      data.aceiteTermoParticipacao || "",
      data.aceiteRegulamento || "",
      data.autorizacaoImagem || "",
      data.nomeAssinatura || "",
    ];

    sheet.appendRow(row);

    const lastRow = sheet.getLastRow();
    const rowRange = sheet.getRange(lastRow, 1, 1, HEADERS.length);
    rowRange.setVerticalAlignment("top").setWrap(true);

    // Destaca visualmente fichas com alerta de saúde ou necessidade de acolhimento
    if (data.alertaSaude === "SIM") {
      sheet.getRange(lastRow, 22).setBackground("#FEE2E2").setFontColor("#991B1B").setFontWeight("bold");
      rowRange.setBackground("#FFFBEB");
    } else if (data.alertaAcolhimento === "SIM") {
      sheet.getRange(lastRow, 23).setBackground("#E0F2FE").setFontColor("#075985").setFontWeight("bold");
      rowRange.setBackground("#F0F9FF");
    }

    return jsonResponse({
      ok: true,
      protocolo: data.protocolo || "",
      row: lastRow,
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: "Erro ao gravar na planilha: " + String(err),
    });
  } finally {
    lock.releaseLock();
  }
}

function getMessageInicio() {
  const sheet = getOrCreateSettingsSheet();
  if (sheet.getLastRow() < 2) return "";

  const settings = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  const setting = settings.find((row) => row[0] === "mensagemInicio");
  return setting ? String(setting[1] || "") : "";
}

function saveMessageInicio(message) {
  const sheet = getOrCreateSettingsSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    const keys = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    const index = keys.findIndex((row) => row[0] === "mensagemInicio");
    if (index >= 0) {
      sheet.getRange(index + 2, 2).setValue(message);
      return;
    }
  }

  sheet.appendRow(["mensagemInicio", message]);
}

function getOrCreateSettingsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("Configuracao");
  if (!sheet) sheet = ss.insertSheet("Configuracao");
  if (sheet.getLastRow() === 0) sheet.appendRow(["Chave", "Valor"]);
  return sheet;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
