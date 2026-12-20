export const REQUEST_STATUS = [
  "recebida",
  "em_analise",
  "em_contato",
  "aprovada",
  "instalacao_agendada",
  "concluida",
  "cancelada",
] as const;
export type RequestStatus = (typeof REQUEST_STATUS)[number];

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  recebida: "Recebida",
  em_analise: "Em análise",
  em_contato: "Em contato",
  aprovada: "Aprovada",
  instalacao_agendada: "Instalação agendada",
  concluida: "Concluída",
  cancelada: "Cancelada",
};

export const REQUEST_KIND = ["cobertura", "contratacao", "empresarial"] as const;
export type RequestKind = (typeof REQUEST_KIND)[number];
export const REQUEST_KIND_LABEL: Record<RequestKind, string> = {
  cobertura: "Consulta de disponibilidade",
  contratacao: "Contratação",
  empresarial: "Orçamento empresarial",
};

export const TICKET_STATUS = ["aberto", "em_atendimento", "respondido", "encerrado"] as const;
export type TicketStatus = (typeof TICKET_STATUS)[number];
export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = {
  aberto: "Aberto",
  em_atendimento: "Em atendimento",
  respondido: "Respondido",
  encerrado: "Encerrado",
};

export const TICKET_CATEGORIES = [
  "Suporte técnico",
  "Problemas de conexão",
  "Lentidão",
  "Dúvidas sobre planos",
  "Financeiro",
  "Segunda via",
  "Informações gerais",
] as const;

export const ROLES = ["admin", "comercial", "suporte"] as const;
export type Role = (typeof ROLES)[number];
export const ROLE_LABEL: Record<Role, string> = {
  admin: "Administrador",
  comercial: "Comercial",
  suporte: "Suporte",
};
export const ROLE_DESCRIPTION: Record<Role, string> = {
  admin: "Acesso completo ao painel.",
  comercial: "Vê e acompanha solicitações, contratações e orçamentos.",
  suporte: "Vê e responde chamados de atendimento.",
};
