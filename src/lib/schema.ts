import { z } from "zod";

export const simNaoEnum = z.enum(["nao", "sim"]);
export type SimNao = z.infer<typeof simNaoEnum>;

/**
 * Calcula idade completa a partir de uma data no formato YYYY-MM-DD.
 */
export function calcularIdade(dataNascimento: string): number | null {
  if (!dataNascimento || !/^\d{4}-\d{2}-\d{2}$/.test(dataNascimento)) {
    return null;
  }
  const [ano, mes, dia] = dataNascimento.split("-").map(Number);
  if (!ano || !mes || !dia) return null;

  const hoje = new Date();
  const nascimento = new Date(ano, mes - 1, dia);
  if (
    nascimento.getFullYear() !== ano ||
    nascimento.getMonth() !== mes - 1 ||
    nascimento.getDate() !== dia
  ) {
    return null;
  }

  let idade = hoje.getFullYear() - ano;
  const diferencaMes = hoje.getMonth() - (mes - 1);
  if (
    diferencaMes < 0 ||
    (diferencaMes === 0 && hoje.getDate() < dia)
  ) {
    idade--;
  }

  if (idade < 0 || idade > 120) return null;
  return idade;
}

export function sugerirTurmaPorIdade(idade: number | null): string {
  if (idade === null) return "A definir pela coordenação";
  if (idade <= 11) return "Infantil (até 11 anos)";
  if (idade < 18) return "Juvenil (12 a 17 anos)";
  return "Adulto (18 anos ou mais)";
}

export function formatarTelefone(valor: string): string {
  const digits = valor.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function formatarCPF(valor: string): string {
  const digits = valor.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

export function validarCPF(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, "");
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += Number(digits[i]) * (10 - i);
  }
  let resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  if (resto !== Number(digits[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += Number(digits[i]) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  return resto === Number(digits[10]);
}

export function formatarDataBR(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [ano, mes, dia] = isoDate.split("-");
  return `${dia}/${mes}/${ano}`;
}

export const inscricaoSchema = z
  .object({
    // 02 / Cadastro do aluno
    nomeAluno: z
      .string()
      .trim()
      .min(3, "Informe o nome completo do aluno."),
    dataNascimento: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data de nascimento válida."),
    cpfAluno: z.string().trim().optional().default(""),
    telefonePrincipal: z
      .string()
      .trim()
      .refine(
        (v) => v.replace(/\D/g, "").length >= 10,
        "Informe um telefone/WhatsApp válido com DDD."
      ),
    email: z
      .string()
      .trim()
      .refine(
        (v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        "Informe um e-mail válido ou deixe em branco."
      )
      .optional()
      .default(""),
    endereco: z
      .string()
      .trim()
      .min(6, "Informe o endereço completo (rua/quadra, número e bairro/cidade)."),
    experiencia: z.string().trim().min(1, "Selecione o nível de experiência."),
    faixaAtual: z.string().trim().min(1, "Selecione a faixa atual."),
    turma: z.string().trim().min(1, "Selecione a turma."),

    // Responsável legal (obrigatório quando menor de 18 anos)
    nomeResponsavel: z.string().trim().optional().default(""),
    parentescoResponsavel: z.string().trim().optional().default(""),
    cpfResponsavel: z.string().trim().optional().default(""),
    telefoneResponsavel: z.string().trim().optional().default(""),
    pessoasAutorizadasBuscar: z.string().trim().optional().default(""),

    // Contato alternativo de emergência
    emergenciaNome: z
      .string()
      .trim()
      .min(3, "Informe o nome do contato de emergência."),
    emergenciaParentesco: z
      .string()
      .trim()
      .min(2, "Informe o parentesco ou relação do contato de emergência."),
    emergenciaTelefone: z
      .string()
      .trim()
      .refine(
        (v) => v.replace(/\D/g, "").length >= 10,
        "Informe um telefone válido com DDD para emergência."
      ),

    // 03 / Saúde e acolhimento (PAR-Q + ficha oficial)
    possuiCondicaoSaude: simNaoEnum,
    condicaoSaudeDetalhes: z.string().trim().optional().default(""),

    usaMedicamentos: simNaoEnum,
    medicamentosDetalhes: z.string().trim().optional().default(""),

    historicoLesoesCrises: simNaoEnum,
    lesoesCrisesDetalhes: z.string().trim().optional().default(""),

    sintomasCardiacos: simNaoEnum,
    sintomasCardiacosDetalhes: z.string().trim().optional().default(""),

    necessitaApoioAdaptacao: simNaoEnum,
    apoioAdaptacaoDetalhes: z.string().trim().optional().default(""),

    sensibilidadeEstimulos: simNaoEnum,
    sensibilidadeEstimulosDetalhes: z.string().trim().optional().default(""),

    comoAcolherDesconforto: z.string().trim().optional().default(""),
    outrasRecomendacoesSeguranca: z.string().trim().optional().default(""),

    // 04 / Autorização de participação + 06 / Ciência do regulamento
    aceiteVeracidadeSaude: z.boolean().refine((v) => v === true, {
      message: "É necessário confirmar o compromisso com as informações de saúde.",
    }),
    aceiteTermoParticipacao: z.boolean().refine((v) => v === true, {
      message: "É necessário concordar com o Termo de Autorização e Participação.",
    }),
    aceiteRegulamento: z.boolean().refine((v) => v === true, {
      message: "É necessário confirmar ciência e compromisso com o regulamento.",
    }),

    // 05 / Autorização de imagem (opcional e independente da inscrição)
    imagemRedesSociais: z.boolean().default(false),
    imagemImpressos: z.boolean().default(false),
    imagemApresentacoes: z.boolean().default(false),
    imagemNaoAutorizo: z.boolean().default(false),

    // Assinatura nominal digital
    nomeAssinatura: z
      .string()
      .trim()
      .min(3, "Digite o nome completo para registrar a assinatura digital."),
  })
  .superRefine((data, ctx) => {
    const idade = calcularIdade(data.dataNascimento);
    if (idade === null || idade < 4) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["dataNascimento"],
        message: "Informe uma data de nascimento válida (idade mínima de 4 anos).",
      });
      return;
    }

    const ehMenor = idade < 18;

    if (!ehMenor) {
      // Maior de idade: CPF do aluno obrigatório e válido
      if (!data.cpfAluno || !validarCPF(data.cpfAluno)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cpfAluno"],
          message: "Informe um CPF válido do aluno (obrigatório para maiores de 18 anos).",
        });
      }
    } else {
      // Menor de idade: dados do responsável legal obrigatórios
      if (data.cpfAluno && data.cpfAluno.replace(/\D/g, "").length > 0 && !validarCPF(data.cpfAluno)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cpfAluno"],
          message: "CPF do aluno inválido (deixe em branco ou informe um CPF válido).",
        });
      }
      if (!data.nomeResponsavel || data.nomeResponsavel.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["nomeResponsavel"],
          message: "Informe o nome completo do responsável legal.",
        });
      }
      if (!data.parentescoResponsavel) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["parentescoResponsavel"],
          message: "Informe o parentesco do responsável legal.",
        });
      }
      if (!data.cpfResponsavel || !validarCPF(data.cpfResponsavel)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cpfResponsavel"],
          message: "Informe um CPF válido do responsável legal.",
        });
      }
      if (
        !data.telefoneResponsavel ||
        data.telefoneResponsavel.replace(/\D/g, "").length < 10
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["telefoneResponsavel"],
          message: "Informe o telefone/WhatsApp do responsável legal com DDD.",
        });
      }
      if (!data.pessoasAutorizadasBuscar || data.pessoasAutorizadasBuscar.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["pessoasAutorizadasBuscar"],
          message: "Informe quem está autorizado a buscar o menor ao fim da aula.",
        });
      }
    }

    // Detalhes obrigatórios quando marcar "Sim" nas perguntas de saúde
    if (data.possuiCondicaoSaude === "sim" && data.condicaoSaudeDetalhes.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["condicaoSaudeDetalhes"],
        message: "Descreva a condição de saúde, alergia ou restrição.",
      });
    }
    if (data.usaMedicamentos === "sim" && data.medicamentosDetalhes.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["medicamentosDetalhes"],
        message: "Informe quais medicamentos utiliza e orientações para a aula.",
      });
    }
    if (data.historicoLesoesCrises === "sim" && data.lesoesCrisesDetalhes.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lesoesCrisesDetalhes"],
        message: "Descreva o histórico de lesões, cirurgias, desmaios ou questões respiratórias.",
      });
    }
    if (data.sintomasCardiacos === "sim" && data.sintomasCardiacosDetalhes.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["sintomasCardiacosDetalhes"],
        message: "Descreva o sintoma cardíaco ou recomendação médica.",
      });
    }
    if (data.necessitaApoioAdaptacao === "sim" && data.apoioAdaptacaoDetalhes.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["apoioAdaptacaoDetalhes"],
        message: "Informe qual apoio ou adaptação ajuda o aluno a participar bem.",
      });
    }
    if (data.sensibilidadeEstimulos === "sim" && data.sensibilidadeEstimulosDetalhes.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["sensibilidadeEstimulosDetalhes"],
        message: "Descreva as sensibilidades para que a equipe acolha adequadamente.",
      });
    }
  });

export type InscricaoFormData = z.infer<typeof inscricaoSchema>;

export function avaliarAlertasSaude(data: Pick<
  InscricaoFormData,
  | "possuiCondicaoSaude"
  | "usaMedicamentos"
  | "historicoLesoesCrises"
  | "sintomasCardiacos"
  | "necessitaApoioAdaptacao"
  | "sensibilidadeEstimulos"
>) {
  const alertaClinico =
    data.possuiCondicaoSaude === "sim" ||
    data.usaMedicamentos === "sim" ||
    data.historicoLesoesCrises === "sim" ||
    data.sintomasCardiacos === "sim";

  const necessitaAcolhimento =
    data.necessitaApoioAdaptacao === "sim" ||
    data.sensibilidadeEstimulos === "sim";

  return {
    alertaClinico,
    necessitaAcolhimento,
    possuiQualquerAlerta: alertaClinico || necessitaAcolhimento,
  };
}

export function resumirAutorizacaoImagem(data: Pick<
  InscricaoFormData,
  | "imagemRedesSociais"
  | "imagemImpressos"
  | "imagemApresentacoes"
  | "imagemNaoAutorizo"
>): string {
  if (data.imagemNaoAutorizo) return "Não autorizado";
  const itens: string[] = [];
  if (data.imagemRedesSociais) itens.push("Redes sociais oficiais");
  if (data.imagemImpressos) itens.push("Materiais impressos");
  if (data.imagemApresentacoes) itens.push("Apresentações institucionais");
  return itens.length > 0 ? itens.join("; ") : "Não assinalado (sem autorização)";
}
