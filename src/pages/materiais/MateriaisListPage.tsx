import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { clearSessionAfterUnauthorized } from "../../services/apiClient";
import "./materiais.css";

export interface Material {
  id: number | string;
  nome: string;
  categoria: string;
  descricao?: string;
  ativo?: boolean;
}

const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:8080";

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
      setErro(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar os materiais."
      );
    } finally {
      setLoading(false);
    }
  }, [busca, categoriaFiltro]);

  useEffect(() => {
    carregarMateriais();
  }, [carregarMateriais]);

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
    <section className="materiais-page materiais-page--list" aria-labelledby="titulo-materiais">
      <header className="materiais-page__header">
        <h1 id="titulo-materiais">Catálogo de Materiais</h1>
        {isAdmin && <Link to="/materiais/novo">Novo Material</Link>}
      </header>

      <div className="materiais-filters">
        <label htmlFor="filtro-nome">Buscar por nome</label>
        <input
          id="filtro-nome"
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Ex.: Papelão, Alumínio, PET..."
        />

        <label htmlFor="filtro-categoria">Categoria</label>
<select
  id="filtro-categoria"
  value={categoriaFiltro}
  onChange={(e) => setCategoriaFiltro(e.target.value)}
>
  <option value="">Todas</option>
  <option value="PLÁSTICO">Plástico</option>
  <option value="PAPEL">Papel</option>
  <option value="VIDRO">Vidro</option>
  <option value="METAL">Metal</option>
  <option value="ORGÂNICO">Orgânico</option>
  <option value="ELETRÔNICO">Eletrônico</option>
</select>
      </div>

      {feedback && (
        <div className="materiais-alert materiais-alert--success" role="status">
          <p>{feedback}</p>
        </div>
      )}

      {loading && (
        <div className="materiais-state" role="status">
          <p>Carregando materiais...</p>
        </div>
      )}

      {!loading && erro && (
        <div className="materiais-alert materiais-alert--error" role="alert">
          <p>{erro}</p>
          <button type="button" onClick={carregarMateriais}>
            Tentar novamente
          </button>
        </div>
      )}

      {!loading && !erro && materiais.length === 0 && (
        <div className="materiais-empty">
          <p>Nenhum material encontrado.</p>
        </div>
      )}

      {!loading && !erro && materiais.length > 0 && (
        <ul className="materiais-grid">
          {materiais.map((material) => (
            <li className="material-card" key={material.id}>
              <div className="material-card__content">
                <strong>{material.nome}</strong> — <span>{material.categoria}</span>
                {material.descricao && <p>{material.descricao}</p>}
              </div>

              <div className="material-card__actions">
                <Link to={`/materiais/${material.id}`}>Detalhes</Link>
                {isAdmin && <Link to={`/materiais/${material.id}/editar`}>Editar</Link>}
                {isAdmin && <button
                  type="button"
                  disabled={excluindoId === material.id}
                  onClick={() => handleExcluir(material)}
                >
                  {excluindoId === material.id ? "Excluindo..." : "Excluir"}
                </button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default MateriaisListPage;
