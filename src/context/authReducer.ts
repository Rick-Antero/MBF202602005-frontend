import type { AuthResponse } from "../types/auth";

export type AuthUser = Pick<AuthResponse, "id" | "nome" | "email" | "role">;

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
}

export type AuthAction =
  | { type: "SIGN_IN"; payload: AuthResponse }
  | { type: "SIGN_OUT" };

export const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case "SIGN_IN":
      return {
        token: action.payload.token,
        user: {
          id: action.payload.id,
          nome: action.payload.nome,
          email: action.payload.email,
          role: action.payload.role,
        },
      };
    case "SIGN_OUT":
      return { token: null, user: null };
    default:
      return state;
  }
};
