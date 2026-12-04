export interface RegistroInscricao {
  protocolo: string;
  dataHora: string;
  tipoInscricao: "Maior de idade" | "Menor de idade" | string;
  nomeAluno: string;
  dataNascimento: string;
  idade: number | string;
  cpfAluno: string;
  telefonePrincipal: string;
  email: string;
  endereco: string;
  experiencia: string;
  faixaAtual: string;
  turma: string;

  nomeResponsavel: string;
  parentescoResponsavel: string;
  cpfResponsavel: string;
  telefoneResponsavel: string;
  pessoasAutorizadasBuscar: string;

  emergenciaNome: string;
  emergenciaParentesco: string;
  emergenciaTelefone: string;

  alertaSaude: "SIM" | "NÃO" | string;
  alertaAcolhimento: "SIM" | "NÃO" | string;
  condicaoSaude: string;
  medicamentos: string;
  lesoesCrises: string;
  sintomasCardiacos: string;
  apoioAdaptacao: string;
  sensibilidadeEstimulos: string;
  comoAcolherDesconforto: string;
  outrasRecomendacoesSeguranca: string;

  aceiteSaude: string;
  aceiteTermoParticipacao: string;
  aceiteRegulamento: string;
  autorizacaoImagem: string;
  nomeAssinatura: string;
}
