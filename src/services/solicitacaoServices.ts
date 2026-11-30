import { api } from "./apiClient";

import type {
  AtualizarStatusPayload,
  ListarSolicitacoesParams,
  SolicitacaoPage,
  SolicitacaoPayload,
  SolicitacaoResponse,
} from "../types/solicitacao";

const BASE_PATH = "/api/solicitacoes";

export function listarSolicitacoes(
  filtros: ListarSolicitacoesParams = {},
): Promise<SolicitacaoPage> {
  const params = new URLSearchParams();

  if (filtros.status) {
    params.set("status", filtros.status);
  }

  params.set("page", String(filtros.page ?? 0));
  params.set("size", String(filtros.size ?? 10));
  params.set("sort", "dataSolicitacao,desc");

  return api<SolicitacaoPage>(
    `${BASE_PATH}?${params.toString()}`,
  );
}

export function buscarSolicitacao(
  id: number | string,
): Promise<SolicitacaoResponse> {
  return api<SolicitacaoResponse>(
    `${BASE_PATH}/${id}`,
  );
}

export function criarSolicitacao(
  payload: SolicitacaoPayload,
): Promise<SolicitacaoResponse> {
  return api<SolicitacaoResponse>(BASE_PATH, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function atualizarStatusSolicitacao(
  id: number | string,
  payload: AtualizarStatusPayload,
): Promise<SolicitacaoResponse> {
  return api<SolicitacaoResponse>(
    `${BASE_PATH}/${id}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}
