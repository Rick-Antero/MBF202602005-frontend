import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { clearSessionAfterUnauthorized } from "../../services/apiClient";

export interface Material {
  id: number | string;
  nome: string;
  categoria: string;
  descricao?: string | null;
  ativo?: boolean;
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

export function MateriaisListPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [materiais, setMateriais] = useState<Material[]>([]);
  const [busca, setBusca] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [excluindoId, setExcluindoId] = useState<number | string | null>(null);

  const carregarMateriais = useCallback(async () => {
    setLoading(true);
    setErro(null);

    try {
      const params = new URLSearchParams();
      if (busca.trim()) params.set("nome", busca.trim());
      if (categoriaFiltro.trim()) params.set("categoria", categoriaFiltro.trim());

      const queryString = params.toString();
      const url = `${API_BASE_URL}/api/materiais${queryString ? `?${queryString}` : ""}`;

      const response = await fetch(url, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        clearSessionAfterUnauthorized(response.status);
        if (response.status >= 500) {
          throw new Error("Não foi possível conectar ao servidor");
        }
        throw new Error(`Erro ao carregar materiais (HTTP ${response.status}).`);
      }

      const data = await response.json();
      const lista: Material[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
          ? data.content
          : [];

      setMateriais(lista);
    } catch (err) {
      if (err instanceof TypeError) {
        setErro("Não foi possível conectar ao servidor");
      } else {
        setErro(
          err instanceof Error
            ? err.message
            : "Não foi possível conectar ao servidor"
        );
      }
    } finally {
      setLoading(false);
    }
  }, [busca, categoriaFiltro]);

  useEffect(() => {
    carregarMateriais();
  }, [carregarMateriais]);

  function handleLimparFiltros() {
    setBusca("");
    setCategoriaFiltro("");
  }

  async function handleExcluir(material: Material) {
    const confirmou = window.confirm(
      `Deseja realmente excluir o material "${material.nome}"?`
    );
    if (!confirmou) return;

    setExcluindoId(material.id);
    setFeedback(null);
    setErro(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/materiais/${material.id}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        clearSessionAfterUnauthorized(response.status);
        if (response.status === 409) {
          throw new Error(
            "Este material está vinculado a pontos de coleta ou solicitações e não pode ser excluído."
          );
        }
        throw new Error(`Erro ao excluir material (HTTP ${response.status}).`);
      }

      setMateriais((prev) => prev.filter((item) => item.id !== material.id));
      setFeedback(`Material "${material.nome}" excluído com sucesso.`);
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : "Não foi possível excluir o material."
      );
    } finally {
      setExcluindoId(null);
    }
  }

  return (
    <div className="mat-page">
      <section aria-labelledby="titulo-materiais" className="mat-hero">
        <div className="mat-container">
          <p className="mat-eyebrow">Catálogo e destinação correta</p>
          <h1 id="titulo-materiais" className="mat-title">
            Materiais
          </h1>
          <p className="mat-subtitle">
            Consulte os materiais cadastrados, filtre por categoria e gerencie os itens
            disponíveis para coleta seletiva.
          </p>
          {isAdmin && <Link to="/materiais/novo" className="mat-btn-primary">
            Cadastrar material
          </Link>}
        </div>
      </section>

      <div className="mat-main mat-container">
        <div className="mat-card">
          <div className="mat-field">
            <label htmlFor="filtro-nome" className="mat-label">
              Buscar material
            </label>
            <input
              id="filtro-nome"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Nome ou descrição"
              className="mat-input"
            />
          </div>

          <div className="mat-field">
            <label htmlFor="filtro-categoria" className="mat-label">
              Categoria
            </label>
            <select
              id="filtro-categoria"
              value={categoriaFiltro}
              onChange={(e) => setCategoriaFiltro(e.target.value)}
              className="mat-select"
            >
              <option value="">Todas as categorias</option>
              {CATEGORIAS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleLimparFiltros}
            className="mat-btn-secondary"
          >
            Limpar filtros
          </button>
        </div>

        {feedback && (
          <div role="status" className="mat-card">
            <p>{feedback}</p>
          </div>
        )}

        {loading && (
          <div role="status" className="mat-alert-error">
            <p>
              <strong>Carregando materiais...</strong>
            </p>
          </div>
        )}

        {!loading && erro && (
          <div role="alert" className="mat-alert-error">
            <p>
              <strong>{erro}</strong>
            </p>
            <button
              type="button"
              onClick={carregarMateriais}
              className="mat-btn-secondary"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !erro && materiais.length === 0 && (
          <div className="mat-card">
            <p>Nenhum material encontrado para os filtros selecionados.</p>
          </div>
        )}

        {!loading && !erro && materiais.length > 0 && (
          <ul className="mat-list">
            {materiais.map((material) => (
              <li key={material.id} className="mat-item">
                <div>
                  <div className="mat-actions">
                    <strong>{material.nome}</strong>
                    <span className="mat-badge">{material.categoria}</span>
                    {typeof material.ativo === "boolean" && (
                      <span className="mat-badge">
                        {material.ativo ? "Ativo" : "Inativo"}
                      </span>
                    )}
                  </div>
                  {material.descricao && <p>{material.descricao}</p>}
                </div>

                <div className="mat-actions">
                  <Link
                    to={`/materiais/${material.id}`}
                    className="mat-btn-secondary"
                    style={{ width: "auto" }}
                  >
                    Detalhes
                  </Link>
                  {isAdmin && <Link
                    to={`/materiais/${material.id}/editar`}
                    className="mat-btn-secondary"
                    style={{ width: "auto" }}
                  >
                    Editar
                  </Link>}
                  {isAdmin && <button
                    type="button"
                    disabled={excluindoId === material.id}
                    onClick={() => handleExcluir(material)}
                    className="mat-btn-danger"
                  >
                    {excluindoId === material.id ? "Excluindo..." : "Excluir"}
                  </button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default MateriaisListPage;