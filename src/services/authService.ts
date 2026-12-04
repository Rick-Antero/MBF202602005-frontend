import { api } from "./apiClient";
import type { AuthResponse } from "../types/auth";

export async function login(email: string, senha: string): Promise<AuthResponse> {
  return api<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  });
}

export async function register(nome: string, email: string, senha: string): Promise<AuthResponse> {
  return api<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ nome, email, senha }),
  });
}
