# Projeto Social Bom Combate — Sistema de Inscrição

Sistema web de inscrição digital do **Projeto Social Bom Combate** (Jiu-Jitsu • **ADMIG Vicente Pires** • *2 Timóteo 4:7*), desenvolvido em **Next.js + TypeScript + Tailwind CSS** com integração gratuita para **Google Sheets** (Planilhas Google) via Google Apps Script.

---

## O que está incluído nesta 1ª versão

Baseado fielmente no **Caderno de Fichas** do projeto:

1. **Etapa 01 — Cadastro do Aluno**: nome, data de nascimento com cálculo automático de idade e detecção de maior/menor de idade, CPF, WhatsApp, endereço, experiência, faixa atual e turma (sugerida automaticamente pela idade).
2. **Etapa 02 — Responsável Legal e Emergência**:
   - **Menor de 18 anos**: exibe automaticamente os campos obrigatórios do responsável legal (nome, parentesco, CPF, WhatsApp) e pessoas autorizadas a buscar o aluno, com botão de 1 clique para copiar os dados para o contato de emergência.
   - **Maior de 18 anos**: dispensa responsável legal e solicita apenas o contato alternativo de emergência.
3. **Etapa 03 — Saúde e Acolhimento (Confidencial)**:
   - Triagem clínica (PAR-Q): condições de saúde/alergias, medicamentos, lesões/cirurgias/convulsões/questões respiratórias e sintomas cardíacos/pressão alta — com aviso automático de recomendação de atestado médico caso algum item seja marcado como **Sim**.
   - Inclusão e acolhimento: necessidade de apoio/adaptação, sensibilidade a sons/toque/estímulos, como identificar e acolher desconforto e recomendações extras.
4. **Etapa 04 — Termos, Regulamento e Assinatura**:
   - **Autorização de Participação** adaptada automaticamente para **Maior de 18 anos** ou **Responsável Legal do menor**.
   - **Ciência do Regulamento** com as 10 regras oficiais do tatame.
   - **Autorização de Uso de Imagem** (opcional e independente da inscrição).
   - **Assinatura Digital Nominal** com data de Brasília/DF e geração de **Comprovante com Protocolo** pronto para imprimir/salvar em PDF.

---

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

> **Modo de teste local:** Enquanto você não configurar `GOOGLE_SHEETS_WEBHOOK_URL` no `.env.local`, as inscrições feitas em desenvolvimento são salvas automaticamente em `data/inscricoes-local.json` para você testar todo o fluxo imediatamente.

---

## Como conectar na Planilha do Google (passo a passo gratuito)

1. Acesse [sheets.google.com](https://sheets.google.com) e crie uma nova planilha (ex.: `Projeto Bom Combate - Inscrições`).
2. No menu superior da planilha, clique em **Extensões → Apps Script**.
3. Apague o conteúdo inicial e cole todo o código do arquivo [`google-apps-script/Code.gs`](google-apps-script/Code.gs).
4. *(Opcional)* Se quiser proteção extra, crie uma senha simples na linha `const SECRET_TOKEN = "";` (ex.: `"bomcombate2026"`).
5. Clique em **Salvar** (`Ctrl + S`).
6. *(Opcional)* Selecione a função `configurarPlanilha` no topo e clique em **Executar** para já criar a aba `Inscricoes` formatada com as cores do projeto.
7. Clique no botão azul **Implantar → Nova implantação**:
   - Clique no ícone de engrenagem ao lado de "Selecionar tipo" e escolha **App da Web**.
   - **Executar como:** `Eu` (sua conta Google).
   - **Quem pode acessar:** `Qualquer pessoa`.
   - Clique em **Implantar** e autorize as permissões solicitadas.
8. Copie a **URL do app da Web** gerada (termina com `/exec`).
9. Na raiz deste projeto, crie um arquivo `.env.local` (baseado em `.env.example`):

```env
GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/SEU_ID_AQUI/exec
GOOGLE_SHEETS_SECRET_TOKEN=
```

10. Reinicie o servidor (`npm run dev`) e faça uma inscrição de teste! A linha aparecerá automaticamente na aba **`Inscricoes`**, com destaque visual em amarelo/vermelho para alunos que sinalizaram alerta de saúde e azul para orientações de acolhimento.

---

## Como imprimir fichas para o arquivo físico (A4)

O sistema gera cada ficha em **2 páginas A4 padronizadas** no visual do *Caderno de Fichas* (Página 1: Cadastro + Saúde e Acolhimento; Página 2: Termo de Autorização + Imagem + Regulamento + linhas para assinatura física do aluno/responsável e da coordenação da igreja):

- **Logo após o envio:** o botão **Imprimir Ficha Completa (A4)** no comprovante já imprime a ficha oficial completa (ou permite salvar em PDF).
- **Depois, a qualquer momento (`/fichas`):** acesse `http://localhost:3000/fichas` (ou clique em **Área da Equipe • Imprimir Fichas** no rodapé), digite a senha da coordenação (`ADMIN_PASSWORD`, padrão `bomcombate` apenas em teste local) e você poderá:
  - Buscar alunos por nome, responsável, protocolo ou telefone;
  - Filtrar por **Atenção Saúde**, **Acolhimento**, **Menores** ou **Maiores**;
  - Pré-visualizar a ficha completa em A4;
  - Imprimir **uma ficha individual** ou selecionar várias e clicar em **Imprimir selecionadas** em lote para arquivar na pasta da igreja.
  - Salvar uma mensagem sobre o início do projeto na planilha e percorrer os contatos pelo botão **Disparar para todos**. Menores recebem no WhatsApp do responsável; maiores, no próprio WhatsApp. O WhatsApp abre uma conversa por vez com o texto preenchido, e a coordenação precisa confirmar cada envio manualmente.

  Para habilitar esse recurso, atualize o código do Apps Script na planilha com o arquivo [`google-apps-script/Code.gs`](google-apps-script/Code.gs) e publique uma nova versão da implantação. A mensagem salva ficará na aba **`Configuracao`**.

---

## Como personalizar dados da igreja / projeto

Edite o arquivo [`src/config/projeto.ts`](src/config/projeto.ts) para ajustar nome da igreja, contato institucional, turmas, faixas ou regras do regulamento.

## Como publicar online gratuitamente (Vercel)

1. Suba o projeto para um repositório no GitHub.
2. Importe o repositório em [vercel.com](https://vercel.com).
3. Em **Settings → Environment Variables**, adicione:
   - `GOOGLE_SHEETS_WEBHOOK_URL`
   - `ADMIN_PASSWORD` (senha forte para a equipe acessar `/fichas`)
   - `GOOGLE_SHEETS_SECRET_TOKEN` (se tiver definido no `Code.gs`)
4. Clique em **Deploy** e compartilhe o link com as famílias no WhatsApp da igreja!
