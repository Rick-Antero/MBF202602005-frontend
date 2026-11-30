import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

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
    <div className="min-h-screen flex flex-col bg-[#141716] text-slate-900">
      <header className="bg-[#181b1a] text-white border-b border-white/10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="font-bold text-lg tracking-tight text-white">
            Coleta Seletiva
          </Link>
          <nav aria-label="Navegação principal" className="flex items-center gap-5 text-sm">
            <Link to="/" className="text-slate-300 hover:text-white transition-colors">
              Início
            </Link>
            <Link to="/pontos" className="text-slate-300 hover:text-white transition-colors">
              Pontos de coleta
            </Link>
            <Link
              to="/materiais"
              aria-current="page"
              className="text-emerald-400 font-semibold"
            >
              Materiais
            </Link>
          </nav>
        </div>
      </header>

      <section
        aria-labelledby="titulo-materiais"
        className="bg-gradient-to-b from-[#0b2b1d] to-[#11241c] text-white py-8 px-4 border-b border-emerald-950"
      >
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400 mb-2">
            Catálogo e destinação correta
          </p>
          <h1 id="titulo-materiais" className="text-3xl font-bold tracking-tight mb-2">
            Materiais
          </h1>
          <p className="text-sm text-emerald-100/80 max-w-xl mb-5 leading-relaxed">
            Consulte os materiais cadastrados, filtre por categoria e gerencie os itens
            disponíveis para coleta seletiva.
          </p>
          <Link
            to="/materiais/novo"
            className="inline-flex items-center justify-center rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold px-4 py-2.5 transition-colors"
          >
            Cadastrar material
          </Link>
        </div>
      </section>

      <main className="flex-1 py-6 px-4 space-y-4 max-w-3xl w-full mx-auto">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 space-y-4">
          <div>
            <label
              htmlFor="filtro-nome"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Buscar material
            </label>
            <input
              id="filtro-nome"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Nome ou descrição"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label
              htmlFor="filtro-categoria"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Categoria
            </label>
            <select
              id="filtro-categoria"
              value={categoriaFiltro}
              onChange={(e) => setCategoriaFiltro(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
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
            className="w-full rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium py-2.5 transition-colors"
          >
            Limpar filtros
          </button>
        </div>

        {feedback && (
          <div
            role="status"
            className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900"
          >
            {feedback}
          </div>
        )}

        {loading && (
          <div
            role="status"
            className="rounded-xl bg-amber-50/95 border border-amber-200 px-4 py-3.5 text-amber-950"
          >
            <p className="text-sm font-semibold">Carregando materiais...</p>
          </div>
        )}

        {!loading && erro && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3.5 text-rose-950 space-y-1.5"
          >
            <p className="text-sm font-semibold">{erro}</p>
            <button
              type="button"
              onClick={carregarMateriais}
              className="text-sm font-semibold text-rose-700 underline hover:text-rose-800"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !erro && materiais.length === 0 && (
          <div className="rounded-xl bg-white border border-slate-200 p-6 text-center text-sm text-slate-600">
            Nenhum material encontrado para os filtros selecionados.
          </div>
        )}

        {!loading && !erro && materiais.length > 0 && (
          <ul className="space-y-3">
            {materiais.map((material) => (
              <li
                key={material.id}
                className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <strong className="text-base font-semibold text-slate-900">
                      {material.nome}
                    </strong>
                    <span className="text-xs font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                      {material.categoria}
                    </span>
                    {typeof material.ativo === "boolean" && (
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          material.ativo
                            ? "bg-slate-100 text-slate-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {material.ativo ? "Ativo" : "Inativo"}
                      </span>
                    )}
                  </div>
                  {material.descricao && (
                    <p className="text-sm text-slate-600">{material.descricao}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/materiais/${material.id}`}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Detalhes
                  </Link>
                  <Link
                    to={`/materiais/${material.id}/editar`}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Editar
                  </Link>
                  <button
                    type="button"
                    disabled={excluindoId === material.id}
                    onClick={() => handleExcluir(material)}
                    className="rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white px-3 py-1.5 text-sm font-medium transition-colors"
                  >
                    {excluindoId === material.id ? "Excluindo..." : "Excluir"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <footer className="py-5 px-4 text-center text-xs text-slate-400 border-t border-white/10">
        Coleta Seletiva — projeto acadêmico
      </footer>
    </div>
  );
}

export default MateriaisListPage;