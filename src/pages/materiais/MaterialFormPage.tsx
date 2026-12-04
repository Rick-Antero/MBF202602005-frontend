import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { clearSessionAfterUnauthorized } from "../../services/apiClient";
import "./materiais.css";

export interface MaterialPayload {
  nome: string;
  categoria: string;
  descricao: string;
  ativo: boolean;
}

interface MaterialResponse extends MaterialPayload {
  id: number | string;
}

const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:8080";

const CATEGORIAS = [
  { value: "PLÁSTICO", label: "Plástico" },
  { value: "PAPEL", label: "Papel" },
  { value: "VIDRO", label: "Vidro" },
  { value: "METAL", label: "Metal" },
  { value: "ORGÂNICO", label: "Orgânico" },
  { value: "ELETRÔNICO", label: "Eletrônico" },
];

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function MaterialFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdicao = Boolean(id);

  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("PLÁSTICO");
  const [descricao, setDescricao] = useState("");
  const [ativo, setAtivo] = useState(true);

  const [carregandoDados, setCarregandoDados] = useState(isEdicao);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregarMaterialParaEdicao = useCallback(async () => {
    if (!id) return;

    setCarregandoDados(true);
    setErro(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/materiais/${id}`, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        clearSessionAfterUnauthorized(response.status);
        if (response.status === 404) {
          throw new Error("Material não encontrado para edição.");
        }
        throw new Error(
          `Erro ao carregar material (HTTP ${response.status}).`
        );
      }

      const data: MaterialResponse = await response.json();
      setNome(data.nome ?? "");
      setCategoria(data.categoria ?? "PLÁSTICO");
      setDescricao(data.descricao ?? "");
      setAtivo(typeof data.ativo === "boolean" ? data.ativo : true);
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar os dados do material."
      );
    } finally {
      setCarregandoDados(false);
    }
  }, [id]);

  useEffect(() => {
    if (isEdicao) {
      carregarMaterialParaEdicao();
    } else {
      setCarregandoDados(false);
    }
  }, [isEdicao, carregarMaterialParaEdicao]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nomeLimpo = nome.trim();
    if (!nomeLimpo) {
      setErro("Informe o nome do material.");
      return;
    }

    setSalvando(true);
    setErro(null);

    const payload: MaterialPayload = {
      nome: nomeLimpo,
      categoria,
      descricao: descricao.trim(),
      ativo,
    };

    const url = isEdicao
      ? `${API_BASE_URL}/api/materiais/${id}`
      : `${API_BASE_URL}/api/materiais`;
    const method = isEdicao ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        clearSessionAfterUnauthorized(response.status);
        throw new Error(
          `Erro ao ${isEdicao ? "atualizar" : "cadastrar"} material (HTTP ${response.status}).`
        );
      }

      navigate("/materiais", { replace: true });
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : `Não foi possível ${isEdicao ? "atualizar" : "cadastrar"} o material.`
      );
      setSalvando(false);
    }
  }

  return (
    <section className="materiais-page materiais-page--form" aria-labelledby="titulo-form-material">
      <header className="materiais-page__header">
        <Link to="/materiais">Voltar para a listagem</Link>
        <h1 id="titulo-form-material">
          {isEdicao ? "Editar Material" : "Novo Material"}
        </h1>
      </header>

      {carregandoDados && (
        <div className="materiais-state" role="status">
          <p>Carregando dados do material...</p>
        </div>
      )}

      {!carregandoDados && erro && (
        <div className="materiais-alert materiais-alert--error" role="alert">
          <p>{erro}</p>
          {isEdicao && !nome && (
            <button type="button" onClick={carregarMaterialParaEdicao}>
              Tentar carregar novamente
            </button>
          )}
        </div>
      )}

      {!carregandoDados && (
        <form className="material-form" onSubmit={handleSubmit}>
          <div className="material-form__field">
            <label htmlFor="material-nome">Nome</label>
            <input
              id="material-nome"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Garrafa PET"
              maxLength={100}
              required
            />
          </div>

          <div className="material-form__field">
            <label htmlFor="material-categoria">Categoria</label>
            <select
              id="material-categoria"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            >
              {CATEGORIAS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="material-form__field">
            <label htmlFor="material-descricao">Descrição</label>
            <textarea
              id="material-descricao"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex.: Embalagens plásticas limpas e secas"
              maxLength={255}
              rows={3}
            />
          </div>

          <div className="material-form__field material-form__field--checkbox">
            <label htmlFor="material-ativo">
              <input
                id="material-ativo"
                type="checkbox"
                checked={ativo}
                onChange={(e) => setAtivo(e.target.checked)}
              />
              Material ativo
            </label>
          </div>

          <div className="material-form__actions">
            <button type="submit" disabled={salvando}>
              {salvando
                ? "Salvando..."
                : isEdicao
                  ? "Salvar alterações"
                  : "Cadastrar material"}
            </button>
            <Link to="/materiais">Cancelar</Link>
          </div>
        </form>
      )}
    </section>
  );
}

export default MaterialFormPage;
