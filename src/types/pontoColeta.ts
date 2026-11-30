import type { MaterialResponse, PageResponse } from "./material";

export interface BairroResponse {
  id: number | string;
  nome: string;
  cidade: string;
}

export interface PontoColetaPayload {
  nome: string;
  endereco: string;
  bairroId: number | string;
  horarioFuncionamento: string;
  telefone: string;
  ativo: boolean;
}

export interface PontoColetaResponse {
  id: number | string;
  nome: string;
  endereco: string;
  horarioFuncionamento?: string | null;
  telefone?: string | null;
  ativo: boolean;
  bairro: BairroResponse;
}

export interface PontoMaterialResponse {
  id: number | string;
  material: MaterialResponse;
  capacidadeKg?: number | null;
  observacao?: string | null;
}

export interface PontoMaterialPayload {
  materialId: number | string;
  capacidadeKg: number | null;
  observacao: string;
}

export interface ListarPontosColetaParams {
  texto?: string;
  bairroId?: number | string;
  ativo?: boolean;
  materialId?: number | string;
  page?: number;
  size?: number;
}

export type PontoColetaPage = PageResponse<PontoColetaResponse>;
