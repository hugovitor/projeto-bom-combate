"use client";

import React from "react";
import { PROJETO_CONFIG } from "@/config/projeto";
import type { RegistroInscricao } from "@/lib/registro";

interface FichaImpressaoA4Props {
  registro: RegistroInscricao;
  quebrarPaginaApos?: boolean;
}

function CheckboxPrint({ checked, label }: { checked: boolean; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-[#111111]">
      <span
        className={`inline-flex h-3.5 w-3.5 items-center justify-center border border-[#111111] text-[10px] font-bold leading-none ${
          checked ? "bg-[#111111] text-white" : "bg-white text-transparent"
        }`}
      >
        X
      </span>
      <span>{label}</span>
    </span>
  );
}

function CabecalhoPagina({
  codigoSecao,
  tituloSecao,
  protocolo,
  subtitulo,
}: {
  codigoSecao: string;
  tituloSecao: string;
  protocolo: string;
  subtitulo?: string;
}) {
  return (
    <div className="mb-4">
      {/* Faixa vermelha e preta igual ao Caderno de Fichas */}
      <div className="mb-3 flex h-1.5 w-full print-color-exact">
        <div className="w-[22%] bg-[#c81e2b]" />
        <div className="w-[78%] bg-[#111111]" />
      </div>

      <div className="flex items-start justify-between gap-4 border-b border-[#d4d4d0] pb-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#c81e2b]">
            CADERNO DE FICHAS • ARQUIVO FÍSICO
          </p>
          <h2 className="mt-0.5 text-lg font-extrabold text-[#111111] leading-tight">
            {codigoSecao} / {tituloSecao}
          </h2>
          {subtitulo && (
            <p className="mt-0.5 text-[11px] text-[#5c636e]">{subtitulo}</p>
          )}
          <p className="mt-1 font-mono text-[10px] font-semibold text-[#111111]">
            Protocolo: {protocolo}
          </p>
        </div>

        <img
          src="/logo-bom-combate.jpg"
          alt={PROJETO_CONFIG.nome}
          className="h-14 w-auto object-contain shrink-0"
        />
      </div>
    </div>
  );
}

function RodapePagina({ numeroPagina }: { numeroPagina: string }) {
  return (
    <div className="mt-5 border-t border-[#d4d4d0] pt-2 text-[9.5px] text-[#5c636e]">
      <p className="mb-1">{PROJETO_CONFIG.rodapeInstitucional}</p>
      <div className="flex items-center justify-between font-semibold">
        <span>
          BOM COMBATE • {PROJETO_CONFIG.igreja.toUpperCase()} |{" "}
          {PROJETO_CONFIG.versiculo}
        </span>
        <span className="text-[#c81e2b]">{numeroPagina}</span>
      </div>
    </div>
  );
}

function CampoLinha({
  label,
  valor,
  className = "",
}: {
  label: string;
  valor?: string | number | null;
  className?: string;
}) {
  const texto =
    valor !== undefined && valor !== null && String(valor).trim() !== ""
      ? String(valor)
      : "—";

  return (
    <div className={`border-b border-[#d4d4d0] pb-1.5 ${className}`}>
      <p className="text-[10px] font-bold uppercase tracking-wide text-[#5c636e]">
        {label}
      </p>
      <p className="mt-0.5 text-[12px] font-medium text-[#111111] whitespace-pre-wrap break-words">
        {texto}
      </p>
    </div>
  );
}

export function FichaImpressaoA4({
  registro,
  quebrarPaginaApos = false,
}: FichaImpressaoA4Props) {
  const ehMenor =
    String(registro.tipoInscricao).toLowerCase().includes("menor");
  const alertaSaude = String(registro.alertaSaude).toUpperCase() === "SIM";
  const alertaAcolhimento =
    String(registro.alertaAcolhimento).toUpperCase() === "SIM";

  const imgTxt = String(registro.autorizacaoImagem || "").toLowerCase();
  const imgRedes = imgTxt.includes("redes sociais");
  const imgImpressos = imgTxt.includes("impressos");
  const imgApresentacoes = imgTxt.includes("apresenta");
  const imgNaoAutorizo = imgTxt.includes("não autorizado");

  return (
    <article
      className={`ficha-impressao-wrapper bg-white text-[#111111] ${
        quebrarPaginaApos ? "print-break-after" : ""
      }`}
    >
      {/* ===================== PÁGINA 1: CADASTRO + SAÚDE E ACOLHIMENTO ===================== */}
      <section className="ficha-pagina p-6 sm:p-8 print:p-0 print-break-after">
        <CabecalhoPagina
          codigoSecao="01 & 02"
          tituloSecao="Cadastro do Aluno, Saúde e Acolhimento"
          protocolo={registro.protocolo}
          subtitulo={`Registrado em ${registro.dataHora} (${PROJETO_CONFIG.cidade}) • ${registro.tipoInscricao}`}
        />

        {/* Alertas destacados no topo da folha impressa */}
        {(alertaSaude || alertaAcolhimento) && (
          <div className="mb-4 flex flex-wrap gap-2 print-color-exact">
            {alertaSaude && (
              <span className="inline-flex items-center rounded border border-[#c81e2b] bg-red-50 px-2.5 py-1 text-[11px] font-bold text-[#991b1b]">
                ATENÇÃO SAÚDE: Verificar condições clínicas / atestado médico
              </span>
            )}
            {alertaAcolhimento && (
              <span className="inline-flex items-center rounded border border-sky-700 bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-900">
                ACOLHIMENTO: Verificar orientações de apoio e sensibilidade
              </span>
            )}
          </div>
        )}

        {/* Bloco 1: Cadastro do aluno */}
        <div className="mb-4">
          <h3 className="mb-2 bg-[#f4f4f2] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#111111] print-color-exact">
            Dados do Aluno
          </h3>
          <div className="grid grid-cols-12 gap-x-4 gap-y-2.5">
            <CampoLinha
              label="Nome completo do aluno"
              valor={registro.nomeAluno}
              className="col-span-8"
            />
            <CampoLinha
              label="Nascimento / Idade"
              valor={`${registro.dataNascimento} (${registro.idade} anos)`}
              className="col-span-4"
            />
            <CampoLinha
              label="CPF do aluno"
              valor={registro.cpfAluno}
              className="col-span-4"
            />
            <CampoLinha
              label="Telefone principal (WhatsApp)"
              valor={registro.telefonePrincipal}
              className="col-span-4"
            />
            <CampoLinha
              label="E-mail"
              valor={registro.email}
              className="col-span-4"
            />
            <CampoLinha
              label="Endereço completo"
              valor={registro.endereco}
              className="col-span-12"
            />
            <CampoLinha
              label="Experiência"
              valor={registro.experiencia}
              className="col-span-4"
            />
            <CampoLinha
              label="Faixa atual"
              valor={registro.faixaAtual}
              className="col-span-4"
            />
            <CampoLinha
              label="Turma"
              valor={registro.turma}
              className="col-span-4"
            />
          </div>
        </div>

        {/* Bloco 2: Responsável Legal (se menor) & Contato de Emergência */}
        <div className="mb-4">
          <h3 className="mb-2 bg-[#f4f4f2] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#111111] print-color-exact">
            {ehMenor
              ? "Responsável Legal, Retirada e Emergência"
              : "Contato de Emergência"}
          </h3>
          <div className="grid grid-cols-12 gap-x-4 gap-y-2.5">
            {ehMenor && (
              <>
                <CampoLinha
                  label="Responsável legal"
                  valor={registro.nomeResponsavel}
                  className="col-span-6"
                />
                <CampoLinha
                  label="Parentesco"
                  valor={registro.parentescoResponsavel}
                  className="col-span-3"
                />
                <CampoLinha
                  label="CPF do responsável"
                  valor={registro.cpfResponsavel}
                  className="col-span-3"
                />
                <CampoLinha
                  label="WhatsApp do responsável"
                  valor={registro.telefoneResponsavel}
                  className="col-span-4"
                />
                <CampoLinha
                  label="Pessoas autorizadas a buscar o aluno"
                  valor={registro.pessoasAutorizadasBuscar}
                  className="col-span-8"
                />
              </>
            )}
            <CampoLinha
              label="Contato de emergência (Nome)"
              valor={registro.emergenciaNome}
              className="col-span-5"
            />
            <CampoLinha
              label="Parentesco / Relação"
              valor={registro.emergenciaParentesco}
              className="col-span-3"
            />
            <CampoLinha
              label="Telefone de emergência"
              valor={registro.emergenciaTelefone}
              className="col-span-4"
            />
          </div>
        </div>

        {/* Bloco 3: Saúde e Acolhimento (Confidencial) */}
        <div>
          <div className="mb-2 flex items-center justify-between bg-[#111111] px-2.5 py-1 text-white print-color-exact">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wider">
              Saúde e Acolhimento
            </h3>
            <span className="text-[9.5px] font-semibold uppercase tracking-wider text-white/85">
              CONFIDENCIAL — acesso restrito à equipe autorizada
            </span>
          </div>

          <div className="grid grid-cols-12 gap-x-4 gap-y-2">
            <CampoLinha
              label="1. Condição de saúde, alergia ou restrição à atividade física?"
              valor={registro.condicaoSaude}
              className="col-span-6"
            />
            <CampoLinha
              label="2. Uso de medicamentos / orientações médicas?"
              valor={registro.medicamentos}
              className="col-span-6"
            />
            <CampoLinha
              label="3. Lesões, cirurgias, desmaios, convulsões ou dificuldades respiratórias?"
              valor={registro.lesoesCrises}
              className="col-span-6"
            />
            <CampoLinha
              label="4. Condição cardíaca, pressão alta ou dor no peito em esforço?"
              valor={registro.sintomasCardiacos}
              className="col-span-6"
            />
            <CampoLinha
              label="5. Necessita de apoio ou adaptação para participar?"
              valor={registro.apoioAdaptacao}
              className="col-span-6"
            />
            <CampoLinha
              label="6. Sensibilidade a sons, toque físico ou outros estímulos?"
              valor={registro.sensibilidadeEstimulos}
              className="col-span-6"
            />
            <CampoLinha
              label="7. Como a equipe pode identificar e acolher momentos de desconforto?"
              valor={registro.comoAcolherDesconforto}
              className="col-span-6"
            />
            <CampoLinha
              label="8. Outras informações ou recomendações importantes para segurança"
              valor={registro.outrasRecomendacoesSeguranca}
              className="col-span-6"
            />
          </div>

          <p className="mt-2 text-[10px] text-[#5c636e]">
            <strong>Compromisso de saúde registrado:</strong>{" "}
            {registro.aceiteSaude || "Sim"} — &ldquo;Comprometo-me a informar
            alterações relevantes. Os dados serão utilizados para segurança e
            acolhimento, conforme aviso de privacidade da instituição.&rdquo;
          </p>
        </div>

        <RodapePagina numeroPagina="Pág. 01/02" />
      </section>

      {/* Divisor visual apenas na tela (na impressão há quebra de página) */}
      <div className="my-6 border-t-2 border-dashed border-[#d4d4d0] print:hidden" />

      {/* ===================== PÁGINA 2: TERMOS, IMAGEM, REGULAMENTO E ASSINATURAS ===================== */}
      <section className="ficha-pagina p-6 sm:p-8 print:p-0">
        <CabecalhoPagina
          codigoSecao="03, 04 & 05"
          tituloSecao="Autorização de Participação, Imagem e Regulamento"
          protocolo={registro.protocolo}
          subtitulo={`Aluno(a): ${registro.nomeAluno} • ${registro.tipoInscricao} (${registro.idade} anos)`}
        />

        {/* Autorização de Participação */}
        <div className="mb-4">
          <h3 className="mb-1.5 bg-[#f4f4f2] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#111111] print-color-exact">
            {ehMenor
              ? "Autorização de Participação (Responsável Legal)"
              : "Termo de Consentimento e Participação (Maior de 18 anos)"}
          </h3>
          <div className="space-y-1.5 text-[11px] leading-relaxed text-[#1f2328]">
            {ehMenor ? (
              <p>
                Eu, <strong>{registro.nomeResponsavel || "____________________"}</strong>{" "}
                (CPF {registro.cpfResponsavel || "—"}), na qualidade de{" "}
                <strong>{registro.parentescoResponsavel || "responsável legal"}</strong>,
                autorizo a participação do(a) menor{" "}
                <strong>{registro.nomeAluno}</strong> nas atividades do{" "}
                <strong>{PROJETO_CONFIG.nome}</strong> ({PROJETO_CONFIG.igreja}).
                Estou ciente de que o jiu-jitsu envolve atividade física e
                contato supervisionado, com riscos de quedas, contusões e outras
                lesões. A equipe deverá respeitar idade, desenvolvimento e
                condições individuais.
              </p>
            ) : (
              <p>
                Eu, <strong>{registro.nomeAluno}</strong> (CPF{" "}
                {registro.cpfAluno || "—"}), maior de 18 anos, declaro minha
                participação voluntária nas atividades do{" "}
                <strong>{PROJETO_CONFIG.nome}</strong> ({PROJETO_CONFIG.igreja}).
                Estou ciente de que o jiu-jitsu envolve atividade física e
                contato supervisionado, com riscos de quedas, contusões e outras
                lesões. A equipe deverá respeitar idade, desenvolvimento e
                condições individuais.
              </p>
            )}
            <p>
              Comprometo-me a fornecer informações relevantes de saúde, comunicar
              alterações, respeitar horários e seguir o regulamento. Autorizo a
              equipe a acionar atendimento de emergência e comunicar{" "}
              {ehMenor ? "os responsáveis" : "o contato de emergência"} (
              {registro.emergenciaTelefone}) quando necessário. Estou ciente do
              caráter social, esportivo e cristão do projeto. Este termo não
              exclui nem limita a responsabilidade legal da organização ou dos
              profissionais.
            </p>
            <p className="text-[10.5px] font-semibold text-[#111111]">
              Aceite eletrônico registrado:{" "}
              {registro.aceiteTermoParticipacao || "Sim"}
            </p>
          </div>
        </div>

        {/* Autorização de Imagem */}
        <div className="mb-4 rounded border border-[#d4d4d0] p-3">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#111111]">
              Autorização de Uso de Imagem
            </h3>
            <span className="text-[10px] text-[#5c636e]">
              Documento opcional e independente da inscrição
            </span>
          </div>
          <p className="text-[10.5px] text-[#2c3138] mb-2">
            Autorizo gratuitamente o uso de imagens registradas nas atividades do
            projeto exclusivamente para as finalidades assinaladas abaixo:
          </p>
          <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 mb-2">
            <CheckboxPrint checked={imgRedes} label="Redes sociais oficiais" />
            <CheckboxPrint
              checked={imgImpressos}
              label="Materiais impressos de divulgação"
            />
            <CheckboxPrint
              checked={imgApresentacoes}
              label="Apresentações institucionais"
            />
            <CheckboxPrint
              checked={imgNaoAutorizo}
              label="Não autorizo o uso de imagem"
            />
          </div>
          <p className="text-[9.5px] text-[#5c636e] leading-snug">
            A recusa não impede a participação. A autorização poderá ser revogada
            para usos futuros mediante comunicação à coordenação (
            {PROJETO_CONFIG.contatoInstitucional}). A instituição deverá
            respeitar a dignidade e a privacidade do aluno.
          </p>
        </div>

        {/* Ciência do Regulamento */}
        <div className="mb-5">
          <h3 className="mb-1.5 bg-[#f4f4f2] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#111111] print-color-exact">
            Ciência do Regulamento do Tatame
          </h3>
          <ol className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10.5px] text-[#1f2328]">
            {PROJETO_CONFIG.regrasRegulamento.map((regra, idx) => (
              <li key={regra}>
                <strong>{idx + 1}.</strong> {regra}
              </li>
            ))}
          </ol>
          <p className="mt-1.5 text-[10.5px] font-semibold text-[#111111]">
            Declaração registrada ({registro.aceiteRegulamento || "Sim"}):
            &ldquo;Declaro que recebi as orientações e me comprometo a colaborar
            para o funcionamento seguro das atividades.&rdquo;
          </p>
        </div>

        {/* Bloco de Assinaturas (Registro Eletrônico + Conferência Física para Arquivo) */}
        <div className="rounded border border-[#111111] p-3.5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e2df] pb-2 text-[10.5px]">
            <span>
              <strong>Assinatura eletrônica registrada:</strong>{" "}
              {registro.nomeAssinatura}
            </span>
            <span>
              <strong>{PROJETO_CONFIG.cidade}:</strong> {registro.dataHora}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-8 pt-4">
            <div>
              <div className="border-t border-[#111111] pt-1 text-center">
                <p className="text-[10px] font-bold text-[#111111]">
                  {ehMenor
                    ? "Assinatura do Responsável Legal (conferência física)"
                    : "Assinatura do Aluno (conferência física)"}
                </p>
                <p className="text-[9.5px] text-[#5c636e]">
                  {ehMenor ? registro.nomeResponsavel : registro.nomeAluno}
                </p>
              </div>
            </div>

            <div>
              <div className="border-t border-[#111111] pt-1 text-center">
                <p className="text-[10px] font-bold text-[#111111]">
                  Representante Autorizado da Igreja / Coordenação
                </p>
                <p className="text-[9.5px] text-[#5c636e]">
                  {PROJETO_CONFIG.igreja} • Data de ingresso: ____/____/______
                </p>
              </div>
            </div>
          </div>
        </div>

        <RodapePagina numeroPagina="Pág. 02/02" />
      </section>
    </article>
  );
}
