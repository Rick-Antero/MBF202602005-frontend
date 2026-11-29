# Coleta Seletiva — Front-end

Aplicação web para consulta de pontos de coleta de recicláveis, materiais aceitos e solicitação de coleta. Consome a API REST do projeto [Coleta Seletiva API](https://github.com/lfernandonassau/MBF202602005).

## Tecnologias

- React 19 + TypeScript
- Vite
- React Router
- Vitest + React Testing Library
- ESLint

## Pré-requisitos

- Node.js 20.19 ou superior
- API do back-end rodando (por padrão em `http://localhost:8080`)

## Como rodar

```bash
npm install
npm run dev
```

A aplicação abre em `http://localhost:5173`.

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```
VITE_API_URL=http://localhost:8080
```

| Variável | Descrição |
|---|---|
| `VITE_API_URL` | Endereço base da API do back-end |

Em produção, configure essa variável no painel da plataforma de deploy, apontando para a URL pública da API.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Confere os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Abre a versão de produção localmente |
| `npm test` | Roda a suíte de testes |
| `npm run lint` | Roda o ESLint |

## Estrutura do projeto

```
src/
├── components/   Componentes reutilizáveis (Layout, SearchForm)
├── hooks/        Hooks customizados (useFetch)
├── pages/        Telas da aplicação
├── routes/       Configuração do React Router
├── services/     Comunicação com a API (apiClient)
├── test/         Testes e configuração do Vitest
└── types/        Tipos TypeScript compartilhados
```

## Camada de serviços

Todas as chamadas à API passam por `src/services/apiClient.ts`:

- usa `fetch` com `async/await`;
- envia o token JWT no cabeçalho `Authorization` quando existe;
- confere o status HTTP e, em caso de erro, lança um `ApiError` com `status`, `message` e `fieldErrors`;
- trata a falha de conexão como `ApiError` de status `0`.

```ts
import { api } from '../services/apiClient'

const material = await api<Material>('/api/materiais/1')
```

### Hook `useFetch`

Controla os estados de carregamento, erro e dados, e oferece `refetch` para o "tentar novamente":

```tsx
const { data, loading, error, refetch } = useFetch(() => api<Material[]>('/api/materiais'))
```

## Rotas

As rotas ficam em `src/routes/index.tsx`, todas dentro do layout compartilhado.

| Caminho | Tela |
|---|---|
| `/` | Início |
| `/exemplo/:id` | Exemplo de rota com parâmetro |
| `*` | Página 404 |

Para adicionar uma tela, crie a página em `src/pages/`, registre a rota em `children` (antes da rota `*`) e inclua o link na lista `links` do `Layout`.

## Acessibilidade e responsividade

- Estrutura semântica (`header`, `nav`, `main`, `footer`);
- link "Pular para o conteúdo" para navegação por teclado;
- foco visível em todos os elementos interativos;
- campos com `label` associado e mensagens de erro anunciadas por leitores de tela (`role="alert"`);
- layout adaptável a telas pequenas.

## Testes

```bash
npm test
```

A suíte cobre:

- validação de formulário e interação do usuário (`SearchForm`);
- sucesso e erro da API com `fetch` simulado (`apiClient`);
- renderização da página 404.

## Deploy

O projeto gera arquivos estáticos em `dist/` com `npm run build`. Em plataformas como Vercel ou Netlify:

- **Comando de build:** `npm run build`
- **Pasta de saída:** `dist`
- **Variável de ambiente:** `VITE_API_URL` com a URL da API em produção
- **Rotas do React Router:** configure o redirecionamento de todas as rotas para `index.html`, para que endereços como `/exemplo/5` funcionem ao recarregar a página.

No back-end, a variável `CORS_ALLOWED_ORIGINS` precisa conter a URL do front publicado, sem barra no final.

## Equipe

Projeto acadêmico desenvolvido em grupo.