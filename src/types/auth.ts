export interface AuthResponse {
  token: string;
  tipo: string;
  id: number;
  nome: string;
  email: string;
  role: "USER" | "ADMIN";
}

