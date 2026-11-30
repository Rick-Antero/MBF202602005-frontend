import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

export interface MaterialDetalhe {
  id: number | string;
  nome: string;
  categoria: string;
  descricao?: string | null;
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

export function MaterialDetalhePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [material, setMaterial] = useState<MaterialDetalhe | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  const carregarDetalhe = useCallback(async () => {
    if (!id) {
      setErro("ID do material não informado.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setErro(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/materiais/${id}`, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Material não encontrado.");
        }
        if (response.status >= 500) {
          throw new Error("Não foi possível conectar ao servidor");
        }
        throw new Error(
          `Erro ao carregar detalhes do material (HTTP ${response.status}).`
        );
      }

      const data: MaterialDetalhe = await response.json();
      setMaterial(data);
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
  }, [id]);

  useEffect(() => {
    carregarDetalhe();
  }, [carregarDetalhe]);

  async function handleExcluir() {
    if (!material) return;

    const confirmou = window.confirm(
      `Deseja realmente excluir o material "${material.nome}"?`
    );
    if (!confirmou) return;

    setExcluindo(true);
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

      navigate("/materiais", { replace: true });
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : "Não foi possível excluir o material."
      );
      setExcluindo(false);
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
        aria-labelledby="titulo-detalhe-material"
        className="bg-gradient-to-b from-[#0b2b1d] to-[#11241c] text-white py-8 px-4 border-b border-emerald-950"
      >
        <div className="max-w-3xl mx-auto">
          <Link
            to="/materiais"
            className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-300 hover:text-emerald-200 mb-2"
          >
            ← Voltar para a listagem
          </Link>
          <h1 id="titulo-detalhe-material" className="text-3xl font-bold tracking-tight">
            Detalhes do material
          </h1>
        </div>
      </section>

      <main className="flex-1 py-6 px-4 space-y-4 max-w-3xl w-full mx-auto">
        {loading && (
          <div
            role="status"
            className="rounded-xl bg-amber-50/95 border border-amber-200 px-4 py-3.5 text-amber-950"
          >
            <p className="text-sm font-semibold">Carregando detalhes do material...</p>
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
              onClick={carregarDetalhe}
              className="text-sm font-semibold text-rose-700 underline hover:text-rose-800"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !erro && material && (
          <article className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{material.nome}</h2>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Categoria
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {material.categoria}
                </dd>
              </div>

              {typeof material.ativo === "boolean" && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Situação
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-slate-900">
                    {material.ativo ? "Ativo" : "Inativo"}
                  </dd>
                </div>
              )}

              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Descrição
                </dt>
                <dd className="mt-1 text-sm text-slate-700">
                  {material.descricao || "Sem descrição informada."}
                </dd>
              </div>
            </dl>

            <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
              <Link
                to={`/materiais/${material.id}/editar`}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-sm font-semibold transition-colors"
              >
                Editar
              </Link>
              <button
                type="button"
                disabled={excluindo}
                onClick={handleExcluir}
                className="rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white px-4 py-2 text-sm font-semibold transition-colors"
              >
                {excluindo ? "Excluindo..." : "Excluir"}
              </button>
            </div>
          </article>
        )}
      </main>

      <footer className="py-5 px-4 text-center text-xs text-slate-400 border-t border-white/10">
        Coleta Seletiva — projeto acadêmico
      </footer>
    </div>
  );
}

export default MaterialDetalhePage;