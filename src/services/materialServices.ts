import type {
  ListarMateriaisParams,
  MaterialPayload,
  MaterialResponse,
  PageResponse,
} from "../types/material";
import { clearSessionAfterUnauthorized } from "./apiClient";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:8080";

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function listarMateriais(
  params: ListarMateriaisParams = {}
): Promise<PageResponse<MaterialResponse> | MaterialResponse[]> {
  const searchParams = new URLSearchParams();

  if (params.nome?.trim()) {
    searchParams.set("nome", params.nome.trim());
  }
  if (params.categoria && params.categoria !== "TODAS") {
    searchParams.set("categoria", params.categoria);
  }
  if (typeof params.page === "number") {
    searchParams.set("page", String(params.page));
  }
  if (typeof params.size === "number") {
    searchParams.set("size", String(params.size));
  }

  const queryString = searchParams.toString();
  const url = `${API_BASE_URL}/api/materiais${queryString ? `?${queryString}` : ""}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    clearSessionAfterUnauthorized(response.status);
    throw new Error(`Erro ao listar materiais (HTTP ${response.status}).`);
  }

  return response.json();
}

export async function buscarMaterialPorId(
  id: number | string
): Promise<MaterialResponse> {
  const response = await fetch(`${API_BASE_URL}/api/materiais/${id}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    clearSessionAfterUnauthorized(response.status);
    if (response.status === 404) {
      throw new Error("Material não encontrado.");
    }
    throw new Error(`Erro ao carregar material (HTTP ${response.status}).`);
  }

  return response.json();
}

export async function criarMaterial(
  payload: MaterialPayload
): Promise<MaterialResponse> {
  const response = await fetch(`${API_BASE_URL}/api/materiais`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    clearSessionAfterUnauthorized(response.status);
    throw new Error(`Erro ao cadastrar material (HTTP ${response.status}).`);
  }

  return response.json();
}

export async function atualizarMaterial(
  id: number | string,
  payload: MaterialPayload
): Promise<MaterialResponse> {
  const response = await fetch(`${API_BASE_URL}/api/materiais/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    clearSessionAfterUnauthorized(response.status);
    throw new Error(`Erro ao atualizar material (HTTP ${response.status}).`);
  }

  return response.json();
}

export async function excluirMaterial(id: number | string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/materiais/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    clearSessionAfterUnauthorized(response.status);
    throw new Error(`Erro ao excluir material (HTTP ${response.status}).`);
  }
}
