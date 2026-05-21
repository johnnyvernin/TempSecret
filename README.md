<p align="center">
  <img src="https://img.shields.io/badge/node-%3E%3D18-339933?logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/react-18+-61DAFB?logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/postgresql-16-4169E1?logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/license-MIT-blue" />
</p>

<h1 align="center">🔐 TempSecret</h1>

<p align="center">
  Compartilhe senhas, tokens e informações sensíveis de forma segura.<br/>
  O conteúdo é criptografado, acessível por um link único e <strong>destruído após a primeira leitura</strong>.
</p>

---

## Por que isso existe?

Sabe quando você precisa mandar uma senha pra alguém e manda por Slack, email ou WhatsApp? Aquilo fica salvo pra sempre no histórico. O TempSecret resolve isso: gera um link temporário que só pode ser aberto **uma vez**. Abriu, leu, acabou — o conteúdo some do servidor.

Inspirado no [One-Time Secret](https://onetimesecret.com/), mas pensado pra rodar **dentro do seu próprio ambiente** (on-premise, VPS, rede corporativa, etc.), sem depender de serviço externo.

## Como funciona

```
Você cola o segredo ──▶ Gera um link único ──▶ Envia o link pro destinatário
                                                         │
                                        Destinatário abre o link
                                                         │
                                        Segredo é exibido e DELETADO do banco
                                                         │
                                        Link vira inválido pra sempre ✓
```

**Segurança:**
- O conteúdo é criptografado com **AES-256-GCM** antes de ir pro banco
- Após a leitura, o registro é **deletado** (não apenas marcado)
- Segredos não lidos expiram automaticamente (padrão: 7 dias)

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 18, Vite, React Router, CSS puro |
| Backend | Node.js, Express, Prisma ORM |
| Banco | PostgreSQL 16 |
| Criptografia | `crypto` nativo do Node (AES-256-GCM) |
| Infra local | Docker Compose |

## Screenshots

> _TODO: adicionar screenshots da interface aqui_

<!-- Descomente e substitua pelos caminhos das imagens:
<p align="center">
  <img src=".github/screenshots/create.png" width="45%" />
  <img src=".github/screenshots/reveal.png" width="45%" />
</p>
-->

## Rodando localmente

### Pré-requisitos

- Node.js 18+
- Docker e Docker Compose
- Git

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/tempsecret.git
cd tempsecret
```

### 2. Suba o banco de dados

```bash
docker-compose up -d
```

### 3. Configure o backend

```bash
cd backend
cp .env.example .env   # ou crie o .env manualmente (veja abaixo)
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

Backend roda em `http://localhost:3001`.

### 4. Configure o frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend roda em `http://localhost:5173`.

Pronto. Acesse **http://localhost:5173** e teste.

## Variáveis de ambiente

Crie o arquivo `backend/.env`:

```env
DATABASE_URL="postgresql://tempsecret:tempsecret123@localhost:5432/tempsecret?schema=public"
ENCRYPTION_KEY=<sua-chave-hex-64-chars>
FRONTEND_URL=http://localhost:5173
EXTERNAL_BASE_URL=http://localhost:5173
PORT=3001
```

Para gerar uma chave de criptografia segura:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Estrutura do projeto

```
tempsecret/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma       # modelo de dados
│   └── src/
│       ├── index.js             # entry point do express
│       ├── routes/
│       │   ├── internal.js      # POST - criação de segredos
│       │   └── external.js      # GET  - leitura e destruição
│       └── utils/
│           └── encryption.js    # AES-256-GCM encrypt/decrypt
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── CreateSecret.*   # tela de criação
│       │   └── ViewSecret.*     # tela de visualização
│       └── components/
│           └── Header.*         # header da aplicação
├── docker-compose.yml           # postgres local
└── README.md
```

## API

### `POST /api/internal/secrets`

Cria um novo segredo.

```json
// request
{ "content": "minha senha super secreta", "expiresInHours": 168 }

// response 201
{ "id": "uuid", "link": "http://localhost:5173/secret/uuid", "expiresAt": "..." }
```

### `GET /api/external/secrets/:id/check`

Verifica se o segredo existe (sem consumir).

```json
// response
{ "exists": true }
```

### `GET /api/external/secrets/:id`

Retorna o conteúdo e **destrói** o segredo do banco.

```json
// response 200
{ "content": "minha senha super secreta" }

// response 410 (já lido ou expirado)
{ "error": "This secret has already been viewed" }
```

## Deploy com separação de domínios

O projeto foi pensado pra funcionar com dois domínios em produção:

| Domínio | Quem acessa | O que faz |
|---------|-------------|-----------|
| `interno.empresa.com` | Rede interna | Cria segredos |
| `externo.empresa.com` | Internet | Visualiza segredos |

A separação é feita no **proxy reverso** (NGINX, Traefik, ALB, etc.):

```nginx
# interno.empresa.com
location / {
    proxy_pass http://localhost:5173;
}
location /api/internal {
    proxy_pass http://localhost:3001;
}

# externo.empresa.com — bloqueia criação
location / {
    # serve apenas /secret/:id
    proxy_pass http://localhost:5173;
}
location /api/external {
    proxy_pass http://localhost:3001;
}
location /api/internal {
    return 403;
}
```

Atualize a variável `EXTERNAL_BASE_URL` no `.env` do backend para o domínio externo, assim os links gerados já apontam pro lugar certo.

## Roadmap

- [ ] Proteção por senha (o destinatário precisa digitar uma senha pra ver o segredo)
- [ ] Notificação por email quando o segredo for lido
- [ ] Limite de tentativas de acesso
- [ ] Suporte a upload de arquivos
- [ ] Logs de auditoria

## Licença

MIT — use como quiser.
