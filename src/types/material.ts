export type CategoriaMaterial =
  | "PLÁSTICO"
  | "PAPEL"
  | "VIDRO"
  | "METAL"
  | "ORGÂNICO"
  | "ELETRÔNICO";

export interface MaterialPayload {
  nome: string;
  categoria: CategoriaMaterial | string;
  descricao: string;
  ativo: boolean;
}

export interface MaterialResponse extends MaterialPayload {
  id: number | string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements?: number;
  totalPages?: number;
  number?: number;
  size?: number;
  first?: boolean;
  last?: boolean;
}

export interface ListarMateriaisParams {
  nome?: string;
  categoria?: string;
  page?: number;
  size?: number;
}