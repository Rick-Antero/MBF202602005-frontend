import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { register } from "../../services/authService";
import "./auth.css";

export default function RegisterPage() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [cadastrado, setCadastrado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);
    setCadastrado(false);

    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setEnviando(true);
    try {
      await register(nome.trim(), email.trim(), senha);
      setCadastrado(true);
      setNome("");
      setEmail("");
      setSenha("");
      setConfirmarSenha("");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível concluir o cadastro.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="auth-page" aria-labelledby="register-title">
      <div className="auth-page__intro">
        <p className="auth-page__eyebrow">Participe da coleta seletiva</p>
        <h1 id="register-title">Crie sua conta e encontre pontos para reciclar.</h1>
        <p>
          Com uma conta, você pode consultar os pontos de coleta e os materiais aceitos em cada local.
        </p>
      </div>

      <div className="auth-card">
        <h2>Criar conta</h2>
        <p className="auth-card__description">
          Preencha seus dados. Toda conta nova começa com o perfil de usuário.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-form__field">
            <label htmlFor="register-name">Nome</label>
            <input
              id="register-name"
              name="nome"
              type="text"
              autoComplete="name"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              minLength={2}
              maxLength={120}
              required
            />
          </div>

          <div className="auth-form__field">
            <label htmlFor="register-email">E-mail</label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={150}
              required
            />
          </div>

          <div className="auth-form__field">
            <label htmlFor="register-password">Senha</label>
            <input
              id="register-password"
              name="senha"
              type="password"
              autoComplete="new-password"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              minLength={6}
              required
            />
          </div>

          <div className="auth-form__field">
            <label htmlFor="register-password-confirm">Confirme a senha</label>
            <input
              id="register-password-confirm"
              name="confirmarSenha"
              type="password"
              autoComplete="new-password"
              value={confirmarSenha}
              onChange={(event) => setConfirmarSenha(event.target.value)}
              minLength={6}
              required
            />
          </div>

          {erro && (
            <p className="auth-form__error" role="alert">
              {erro}
            </p>
          )}

          {cadastrado && (
            <p className="auth-form__success" role="status">
              Cadastro concluído com perfil USER. <Link to="/login">Entre na sua conta.</Link>
            </p>
          )}

          <button className="auth-form__submit" type="submit" disabled={enviando}>
            {enviando ? "Cadastrando…" : "Criar conta"}
          </button>
        </form>

        <p className="auth-card__links">
          <Link to="/login">Já tem uma conta? Entrar</Link>
          <Link to="/">Voltar ao início</Link>
        </p>
      </div>
    </section>
  );
}
