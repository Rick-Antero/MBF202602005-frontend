# Coleta Seletiva — Front-end

Aplicação web do sistema acadêmico de coleta seletiva em Maceió/AL. O front-end permite consultar pontos de coleta e materiais aceitos, além de criar e acompanhar solicitações de coleta. Ele consome a [API do projeto](https://github.com/lfernandonassau/MBF202602005).

**Aplicação publicada:** <https://mbf-202602005-frontend.vercel.app>

**API:** <https://coleta-seletiva-api.onrender.com>

## Funcionalidades

- Cadastro de conta e login com autenticação JWT.
- Sessão mantida ao atualizar a página, com opção para sair.
- Consulta paginada de pontos de coleta, com filtros por nome/endereço, bairro, material aceito e situação.
- Detalhes de cada ponto, incluindo endereço, horário, telefone e materiais aceitos.
- Catálogo de materiais, com pesquisa por nome e filtro por categoria.
- Solicitações de coleta com seleção de ponto, materiais e quantidades; consulta da lista e dos detalhes.
- Acompanhamento dos estados Pendente, Confirmada, Coletada e Cancelada.
- Ações administrativas para gerenciar materiais, pontos e os materiais aceitos por cada ponto.
- Rotas protegidas por autenticação e perfil, com retorno ao login quando a sessão expira.
- Layout responsivo e recursos de acessibilidade, como labels associados, foco visível e link para pular ao conteúdo.

## Tecnologias

- React 19 e TypeScript
- Vite
- React Router
- Vitest e React Testing Library
- ESLint

## Requisitos

- Node.js 20.19 ou superior, ou 22.12 ou superior.
- API e banco de dados em execução. Consulte o [README do back-end](https://github.com/lfernandonassau/MBF202602005).

## Executar localmente

Na pasta do front-end, instale as dependências e inicie o servidor:

```bash
npm install
npm run dev
```

Acesse <http://localhost:5173>.

Se estiver usando PowerShell e a execução de `npm.ps1` estiver bloqueada, use os comandos equivalentes `npm.cmd install` e `npm.cmd run dev`.

### Configurar o endereço da API

Por padrão, o front-end usa `http://localhost:8080`. Para apontar para outro endereço, crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_URL=http://localhost:8080
```

Reinicie o servidor de desenvolvimento após alterar essa variável. Não coloque segredos ou senhas do banco nesse arquivo do front-end.

## Contas e permissões

O cadastro público cria contas com o perfil `USER`. Usuários autenticados podem consultar materiais e pontos, além de criar e acompanhar suas próprias solicitações. As operações de cadastro, edição e exclusão de materiais e pontos são restritas ao perfil `ADMIN`; administradores também podem acompanhar solicitações e atualizar seus status.

Para preparar uma conta administrativa em ambiente local, siga as instruções de demonstração no [README do back-end](https://github.com/lfernandonassau/MBF202602005). O back-end também valida as permissões; esconder ações na interface não substitui essa proteção.

## Principais rotas

| Caminho | Acesso | Tela |
| --- | --- | --- |
| `/` | Público | Página inicial |
| `/login` | Visitante | Entrar |
| `/cadastro` | Visitante | Criar conta |
| `/pontos-coleta` | Autenticado | Consultar e filtrar pontos |
| `/pontos-coleta/:id` | Autenticado | Detalhes do ponto e materiais aceitos |
| `/pontos-coleta/novo` | `ADMIN` | Cadastrar ponto |
| `/pontos-coleta/:id/editar` | `ADMIN` | Editar ponto |
| `/materiais` | Autenticado | Consultar e filtrar materiais |
| `/materiais/:id` | Autenticado | Detalhes do material |
| `/materiais/novo` | `ADMIN` | Cadastrar material |
| `/materiais/:id/editar` | `ADMIN` | Editar material |
| `/solicitacoes` | Autenticado | Listar solicitações permitidas para a conta |
| `/solicitacoes/nova` | Autenticado | Criar solicitação de coleta |
| `/solicitacoes/:id` | Autenticado | Consultar detalhes e acompanhar status |
| Qualquer outra rota | Público | Página não encontrada |

## Comandos

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor local |
| `npm run build` | Verifica os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Pré-visualiza localmente o build de produção |
| `npm run test` | Executa os testes automatizados |
| `npm run lint` | Verifica o código com ESLint |

Para validar antes de publicar:

```bash
npm run lint
npm run test
npm run build
```

## Publicação

A aplicação está publicada na Vercel: <https://mbf-202602005-frontend.vercel.app>.

O projeto Vercel está conectado ao repositório e publica a branch `feat/pontos-coleta` em produção. Novos commits nessa branch atualizam o site; outras branches geram prévias.

Configuração do projeto:

- Framework: Vite
- Comando de build: `npm run build`
- Diretório de saída: `dist`
- Variável `VITE_API_URL`: `https://coleta-seletiva-api.onrender.com`
- O arquivo `vercel.json` reescreve as rotas do React Router para `index.html`, permitindo recarregar páginas internas.

O valor de `VITE_API_URL` é incorporado durante o build. Depois de alterá-lo na Vercel, faça uma nova publicação. No back-end, `CORS_ALLOWED_ORIGINS` deve incluir `https://mbf-202602005-frontend.vercel.app`.
## Estrutura do projeto

```text
src/
├── components/   Layout, navegação e proteção de rotas
├── context/      Estado e reducer de autenticação
├── hooks/        Hooks compartilhados
├── pages/        Início, autenticação, materiais, pontos e solicitações
├── routes/       Rotas da aplicação
├── services/     Comunicação com a API
├── test/         Configuração de testes
└── types/        Tipos compartilhados
```
