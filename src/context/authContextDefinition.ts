import { createContext } from "react";
import type { AuthResponse } from "../types/auth";
import type { AuthUser } from "./authReducer";

export interface AuthContextValue {
  isAuthenticated: boolean;
  user: AuthUser | null;
  signIn: (response: AuthResponse) => void;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
