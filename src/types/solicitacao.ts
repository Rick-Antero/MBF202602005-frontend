import type { PageResponse } from "./material";

export type StatusSolicitacao =
  | "Pendente"
  | "Confirmada"
  | "Coletada"
  | "Cancelada";

export interface ItemSolicitacaoPayload {
  materialId: number | string;
  quantidade: number;
}

export interface SolicitacaoPayload {
  pontoColetaId: number | string;
  observacao: string | null;
  itens: ItemSolicitacaoPayload[];
}

export interface ItemSolicitacaoResponse {
  id: number | string;
  materialId: number | string;
  materialNome: string;
  quantidade: number;
}

export interface SolicitacaoResponse {
  id: number | string;
  usuarioId: number | string;
  pontoColetaId: number | string;
  status: StatusSolicitacao;
  dataSolicitacao: string;
  dataAtualizacao: string;
  observacao: string | null;
  itens: ItemSolicitacaoResponse[];
}

export interface AtualizarStatusPayload {
  status: StatusSolicitacao;
}

export interface ListarSolicitacoesParams {
  status?: StatusSolicitacao;
  page?: number;
  size?: number;
}

export type SolicitacaoPage =
  PageResponse<SolicitacaoResponse>;
