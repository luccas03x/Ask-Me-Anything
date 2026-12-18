<h1 align="center">🙋 AMA – Ask Me Anything</h1>

<p align="center">
  Salas públicas de perguntas e respostas em tempo real: você cria uma sala, compartilha o link, as pessoas mandam perguntas e curtem as que querem ver respondidas primeiro. Back-end em Go e front-end em React.
</p>

<p align="center">
  <a href="https://luccas03x.github.io/Ask-Me-Anything/"><strong>🔗 Acesse a versão web</strong></a>
</p>

<p align="center">
  <img alt="Prévia do site: uma sala com perguntas ordenadas pelas curtidas, no computador e no celular" src="./readme/banner.jpg" width="100%">
</p>

## 📌 Sobre

Fiz esse projeto em 2024 acompanhando as quatro aulas do evento **Go + React na Prática**, da [Rocketseat](https://www.rocketseat.com.br/). As duas primeiras aulas montam a API em Go e as duas últimas montam o front-end em React, que conversa com a API e recebe as atualizações por **WebSocket**.

| Aula | Parte | O que entra no projeto |
|---|---|---|
| 1 | Go | Banco PostgreSQL no Docker, migrações com o tern, queries com o sqlc e começo da API |
| 2 | Go | Rotas de salas e perguntas, curtidas, WebSocket para avisar quem está na sala |
| 3 | React | Projeto com Vite e Tailwind, telas de criar sala e da sala |
| 4 | React | Integração com a API, React Query, curtidas e atualização em tempo real |

O repositório tem duas partes:

| Pasta | O que tem |
|---|---|
| [`server/`](server/) | API em Go (chi, pgx, sqlc, gorilla/websocket) |
| [`web/`](web/) | Front-end em React 19 com TypeScript e Tailwind |
| [`docs/`](docs/) | Build da versão web, publicado no GitHub Pages |

## ✨ Funcionalidades

- **Criar sala** com um nome e ir direto para ela
- **Compartilhar a sala** pelo menu de compartilhar do celular ou copiando o link
- **Enviar perguntas** na sala
- **Curtir e descurtir perguntas**, com a lista sempre ordenada pelas mais curtidas
- **Tempo real**: perguntas novas, curtidas e perguntas respondidas aparecem na tela de todo mundo sem recarregar
- **Perguntas respondidas** ficam apagadas e não podem mais ser curtidas. Quem marca como respondida é o dono da sala, pela rota `PATCH /answer` da API (como na aula, essa parte não tem botão no front-end)

## 🌐 Versão web

Como o GitHub Pages não roda Go nem PostgreSQL, a versão publicada funciona só no navegador. As telas e o código do front-end são os mesmos, mas no lugar da API as salas e perguntas ficam salvas no `localStorage`, e no lugar do WebSocket é usado um `BroadcastChannel`, que avisa as outras abas do mesmo navegador.

Para ver o tempo real funcionando, abra a mesma sala em duas abas e mande uma pergunta em uma delas. Na tela inicial também tem um link para uma **sala de exemplo** com algumas perguntas.

O site entra nesse modo sozinho quando não tem o endereço da API configurado. Para gerar a versão do Pages de novo:

```bash
cd web
npm run build:pages
```

## ▶️ Como executar

Precisa ter instalado: **Go**, **Node.js** e **Docker**.

**1. API (Go)**

```bash
cd server

# criar o .env a partir do exemplo
copy env.example .env       # Windows
cp env.example .env         # Linux/Mac

# subir o PostgreSQL (e o pgAdmin em http://localhost:8081)
docker compose up -d

# instalar o tern e rodar as migrações
go install github.com/jackc/tern/v2@latest
go run ./cmd/tools/terndotenv

# iniciar a API em http://localhost:8080
go run ./cmd/wsrs
```

O sqlc só é necessário se você mudar as queries em `internal/store/pgstore/queries`. Depois de instalar ele, `go generate ./...` roda as migrações e gera o código de novo. Na pasta [`server/docs`](server/docs) tem a coleção do Postman com todas as rotas.

**2. Front-end (React)**

```bash
cd web

copy env.example .env       # Windows
cp env.example .env         # Linux/Mac

npm install
npm run dev
```

Depois acesse `http://localhost:5173`.

## 🔧 O que eu mudei nesta revisão

Revisei o projeto antes de publicar com a ajuda do **Claude**, a IA da Anthropic. Ele me ajudou a revisar o código inteiro, encontrar e corrigir os bugs e fazer estas mudanças em relação ao código das aulas:

**API (Go)**

- **Fixei a versão do PostgreSQL no Docker.** O `compose.yml` usava `postgres:latest`, e a partir do PostgreSQL 18 a imagem mudou a pasta dos dados e não sobe mais com o volume configurado na aula.
- **Conexões do WebSocket que caíam ficavam presas.** O servidor nunca lia nada do WebSocket, então não percebia quando alguém fechava a aba. Agora ele fica lendo a conexão e tira o cliente da lista assim que ela fecha.
- **Dava para curtir ou responder pergunta de outra sala.** As rotas de uma pergunta só checavam se a sala da URL existia. Agora também conferem se a pergunta é dessa sala.
- **As curtidas podiam ficar negativas** ao descurtir uma pergunta com zero curtidas.
- **Sala e pergunta não encontradas** passaram a responder `404`, em vez de `400`.
- **Validação do nome da sala e da pergunta**, que antes aceitavam texto vazio e quebravam no banco com mais de 255 caracteres.
- **Desligamento do servidor com `Shutdown`**, esperando as requisições terminarem, e a saída do tern aparecendo no terminal quando uma migração falha.
- **Troquei o `.env` versionado por um `env.example`**, que serve de modelo para cada um criar o seu.

**Front-end (React)**

- **Passei do React 19 RC para o React 19 estável** e atualizei o React Query, o lucide-react e o sonner, que não instalavam mais com a versão RC.
- **Os erros da API não eram tratados.** O `fetch` não olhava o status da resposta, então um erro do servidor passava como sucesso e o toast de erro nunca aparecia.
- **Sala inexistente deixava a tela em branco.** Agora aparece uma página avisando que a sala não existe, com um botão para voltar.
- **A curtida era marcada mesmo quando a requisição falhava**, e sumia ao recarregar a página (dava para curtir a mesma pergunta várias vezes). Agora ela só é marcada quando dá certo e fica salva no navegador.
- **O endereço do WebSocket estava fixo** em `ws://localhost:8080`. Agora ele vem do `.env`, junto com o da API, e a conexão tenta voltar sozinha se cair.
- **A pergunta enviada aparece na hora**, mesmo que o WebSocket esteja desconectado, sem ficar duplicada quando o evento chega.
- **O `.sort()` mexia direto no cache do React Query**; agora a ordenação é feita numa cópia da lista.
- **Botão de compartilhar**: era `type="submit"`, chamava `canShare()` sem argumentos e não tratava quando a pessoa cancelava.
- **Botões desabilitados enquanto a requisição roda**, para não criar a mesma sala ou pergunta duas vezes.
- **Mensagem de sala vazia** e corrigi o título da aba, que estava "Ask my anything".
- **Criei a versão web** para o GitHub Pages, com dados salvos no navegador e uma sala de exemplo.

## 🛠️ Tecnologias

**API**

- Go
- PostgreSQL e Docker Compose (com pgAdmin)
- [chi](https://github.com/go-chi/chi) (rotas e middlewares)
- [pgx](https://github.com/jackc/pgx) (driver do PostgreSQL)
- [sqlc](https://sqlc.dev/) (gera código Go a partir de SQL)
- [tern](https://github.com/jackc/tern) (migrações)
- [gorilla/websocket](https://github.com/gorilla/websocket)

**Front-end**

- React 19 e TypeScript
- Vite
- Tailwind CSS
- TanStack React Query
- React Router
- lucide-react (ícones) e sonner (toasts)

## 🧠 O que eu aprendi

**Go**

- Organizar um projeto Go com as pastas `cmd/` e `internal/`
- Subir o PostgreSQL e o pgAdmin com **Docker Compose**, usando variáveis de ambiente
- Criar migrações com o **tern** e rodar ele por um programa em Go que lê o `.env`
- Escrever as queries em SQL e deixar o **sqlc** gerar as funções e structs tipadas
- Usar o `go generate` para automatizar as migrações e a geração de código
- Conectar no banco com um **pool de conexões** do pgx
- Criar rotas com o **chi**, com rotas aninhadas, parâmetros na URL e middlewares (logger, recoverer, CORS)
- Ler e devolver JSON com `encoding/json` e responder erros com o status certo
- Tratar erros do jeito do Go (`if err != nil`) e comparar com `errors.Is`
- Usar **goroutines**, `context` e `sync.Mutex` para avisar os clientes de cada sala pelo **WebSocket** sem conflito entre requisições
- Desligar o servidor ao apertar Ctrl+C escutando o sinal do sistema

**React**

- Criar um projeto com **Vite**, TypeScript e Tailwind
- Montar as páginas com o **React Router** e ler parâmetros da URL com `useParams`
- Usar as **actions de formulário do React 19** (`<form action={...}>`) com `FormData`
- Buscar dados com o **React Query** (`useSuspenseQuery`) e mostrar o carregamento com `Suspense`
- Atualizar o cache do React Query na mão com `setQueryData` quando chega um evento do **WebSocket**
- Separar as chamadas da API em funções na pasta `http/`
- Criar um **hook próprio** com `useEffect` para abrir e fechar o WebSocket
- Usar **union types** no TypeScript para tipar cada tipo de evento
- Estilizar com Tailwind usando `data-*` atributos (`data-[answered=true]:opacity-50`)
- Usar a **Web Share API** e a área de transferência para compartilhar o link

## 🙏 Créditos

Esse é um projeto de estudo feito acompanhando as aulas do evento **Go + React na Prática**, da [**Rocketseat**](https://www.rocketseat.com.br/). A ideia, o layout, a logo e o código base são do material das aulas. As perguntas da sala de exemplo da versão web foram criadas só para a demonstração.
