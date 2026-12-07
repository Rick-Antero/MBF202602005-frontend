import { useEffect, useMemo, useReducer, type ReactNode } from "react";
import { SESSION_EXPIRED_EVENT, TOKEN_KEY } from "../services/apiClient";
import { AuthContext, type AuthContextValue } from "./authContextDefinition";
import { authReducer, type AuthState, type AuthUser } from "./authReducer";

const USER_KEY = "usuarioAutenticado";

function readInitialState(): AuthState {
  const token = localStorage.getItem(TOKEN_KEY);
  const storedUser = localStorage.getItem(USER_KEY);
  let user: AuthUser | null = null;

  if (storedUser) {
    try {
      const parsed: unknown = JSON.parse(storedUser);
      if (
        typeof parsed === "object" &&
        parsed !== null &&
        "id" in parsed && typeof parsed.id === "number" &&
        "nome" in parsed && typeof parsed.nome === "string" &&
        "email" in parsed && typeof parsed.email === "string" &&
        "role" in parsed && (parsed.role === "USER" || parsed.role === "ADMIN")
      ) {
        user = parsed as AuthUser;
      } else {
        localStorage.removeItem(USER_KEY);
      }
    } catch {
      localStorage.removeItem(USER_KEY);
    }
  }

  if (!token || !user) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    return { token: null, user: null };
  }

  return { token, user };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, undefined, readInitialState);

  useEffect(() => {
    function handleExpiredSession() {
      localStorage.removeItem(USER_KEY);
      dispatch({ type: "SIGN_OUT" });
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpiredSession);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpiredSession);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: Boolean(state.token),
      user: state.user,
      signIn: (response) => {
        const user: AuthUser = {
          id: response.id,
          nome: response.nome,
          email: response.email,
          role: response.role,
        };
        localStorage.setItem(TOKEN_KEY, response.token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        dispatch({ type: "SIGN_IN", payload: response });
      },
      signOut: () => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        dispatch({ type: "SIGN_OUT" });
      },
    }),
    [state.token, state.user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
