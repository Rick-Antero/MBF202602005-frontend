import { api } from "./apiClient";
import type { MaterialResponse, PageResponse } from "../types/material";
import type {
  BairroResponse,
  ListarPontosColetaParams,
  PontoColetaPage,
  PontoColetaPayload,
  PontoColetaResponse,
  PontoMaterialPayload,
  PontoMaterialResponse,
} from "../types/pontoColeta";

export function listarPontosColeta(
  filtros: ListarPontosColetaParams = {},
): Promise<PontoColetaPage> {
  const params = new URLSearchParams();

  if (filtros.texto?.trim()) params.set("texto", filtros.texto.trim());
  if (filtros.bairroId) params.set("bairroId", String(filtros.bairroId));
  if (typeof filtros.ativo === "boolean") {
    params.set("ativo", String(filtros.ativo));
  }
  if (filtros.materialId) params.set("materialId", String(filtros.materialId));
  params.set("page", String(filtros.page ?? 0));
  params.set("size", String(filtros.size ?? 12));
  params.set("sort", "nome,asc");

  return api<PontoColetaPage>(`/api/pontos-coleta?${params.toString()}`);
}

export function buscarPontoColeta(
  id: number | string,
): Promise<PontoColetaResponse> {
  return api<PontoColetaResponse>(`/api/pontos-coleta/${id}`);
}

export function criarPontoColeta(
  payload: PontoColetaPayload,
): Promise<PontoColetaResponse> {
  return api<PontoColetaResponse>("/api/pontos-coleta", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function atualizarPontoColeta(
  id: number | string,
  payload: PontoColetaPayload,
): Promise<PontoColetaResponse> {
  return api<PontoColetaResponse>(`/api/pontos-coleta/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function excluirPontoColeta(id: number | string): Promise<void> {
  return api<void>(`/api/pontos-coleta/${id}`, { method: "DELETE" });
}

export function listarMateriaisAceitos(
  pontoId: number | string,
): Promise<PontoMaterialResponse[]> {
  return api<PontoMaterialResponse[]>(`/api/pontos-coleta/${pontoId}/materiais`);
}

export function vincularMaterialAceito(
  pontoId: number | string,
  payload: PontoMaterialPayload,
): Promise<PontoMaterialResponse> {
  return api<PontoMaterialResponse>(`/api/pontos-coleta/${pontoId}/materiais`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function desvincularMaterialAceito(
  pontoId: number | string,
  materialId: number | string,
): Promise<void> {
  return api<void>(`/api/pontos-coleta/${pontoId}/materiais/${materialId}`, {
    method: "DELETE",
  });
}

export async function listarMateriaisParaFiltro(): Promise<MaterialResponse[]> {
  const page = await api<PageResponse<MaterialResponse>>(
    "/api/materiais?page=0&size=100&sort=nome,asc",
  );
  return page.content;
}

export async function listarBairrosParaFiltro(): Promise<BairroResponse[]> {
  const page = await api<PageResponse<BairroResponse>>(
    "/api/bairros?page=0&size=100&sort=nome,asc",
  );
  return page.content;
}
