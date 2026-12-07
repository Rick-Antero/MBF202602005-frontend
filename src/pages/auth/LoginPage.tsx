import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login } from "../../services/authService";
import { useAuth } from "../../hooks/useAuth";
import "./auth.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);
    setEnviando(true);

    try {
      const response = await login(email.trim(), senha);
      signIn(response);
      const destino = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      navigate(destino ?? "/pontos-coleta", { replace: true });
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível entrar. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="auth-page" aria-labelledby="login-title">
      <div className="auth-page__intro">
        <p className="auth-page__eyebrow">Sua conta de coleta seletiva</p>
        <h1 id="login-title">Entre para encontrar o destino certo para seus recicláveis.</h1>
        <p>
          Acesse os pontos de coleta da sua região e consulte os materiais recebidos em cada local.
        </p>
      </div>

      <div className="auth-card">
        <h2>Acesse sua conta</h2>
        <p className="auth-card__description">Use o e-mail e a senha cadastrados no sistema.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-form__field">
            <label htmlFor="login-email">E-mail</label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              inputMode="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              maxLength={150}
            />
          </div>

          <div className="auth-form__field">
            <label htmlFor="login-password">Senha</label>
            <input
              id="login-password"
              name="senha"
              type="password"
              autoComplete="current-password"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              required
            />
          </div>

          {erro && (
            <p className="auth-form__error" role="alert">
              {erro}
            </p>
          )}

          <button className="auth-form__submit" type="submit" disabled={enviando}>
            {enviando ? "Entrando…" : "Entrar"}
          </button>
        </form>

        <p className="auth-card__links">
          <Link to="/cadastro">Ainda não tem uma conta? Cadastre-se</Link>
          <Link to="/">Voltar ao início</Link>
        </p>
      </div>
    </section>
  );
}
