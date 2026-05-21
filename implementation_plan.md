# TempSecret — Plano de Implementação

Clone do One-Time Secret para ambiente corporativo. Criação de segredos em domínio interno, visualização em domínio externo. Segredos são criptografados, de leitura única, e expiram em 7 dias.

## Decisões Finais

| Decisão | Escolha |
|---|---|
| Nome do sistema | **TempSecret** |
| Backend | Node.js + Express + Prisma ORM |
| Frontend | React + Vite |
| Banco de dados | PostgreSQL (Docker) |
| Senha extra no segredo | Não (versão futura) |
| Expiração padrão | 7 dias |
| Estrutura do projeto | Separação clássica (`/backend` + `/frontend`) |
| CSS | Vanilla CSS moderno (dark theme, glassmorphism, animações) |

## Arquitetura

```mermaid
graph LR
    subgraph "Domínio Interno (criação)"
        A["Usuário Interno"] --> B["Frontend /create"]
        B --> C["POST /api/internal/secrets"]
    end

    subgraph "Domínio Externo (visualização)"
        D["Usuário Externo"] --> E["Frontend /secret/:id"]
        E --> F["GET /api/external/secrets/:id"]
    end

    C --> G["PostgreSQL"]
    F --> G
```

## Contrato da API

### `POST /api/internal/secrets`
Cria um segredo criptografado.

```json
// Request Body
{ "content": "meu segredo", "expiresInDays": 7 }

// Response 201
{ "id": "uuid", "link": "https://external.domain/secret/uuid", "expiresAt": "2026-05-28T..." }
```

### `GET /api/external/secrets/:id/check`
Verifica se o segredo existe (sem revelar).

```json
// Response 200
{ "exists": true }
```

### `GET /api/external/secrets/:id`
Revela e destrói o segredo.

```json
// Response 200
{ "content": "meu segredo" }

// Response 404
{ "error": "Secret not found" }

// Response 410
{ "error": "This secret has already been viewed" }
```

## Estrutura de Diretórios

```
TempSecret/
├── backend/
│   ├── package.json
│   ├── .env
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── index.js
│       ├── routes/
│       │   ├── internal.js
│       │   └── external.js
│       └── utils/
│           └── encryption.js
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── pages/
│       │   ├── CreateSecret.jsx / .css
│       │   └── ViewSecret.jsx / .css
│       └── components/
│           └── Header.jsx / .css
├── docker-compose.yml
├── README.md
└── implementation_plan.md
```

## Modelo de Dados (Prisma)

```prisma
model Secret {
  id               String   @id @default(uuid())
  encryptedContent String   @map("encrypted_content")
  iv               String
  authTag          String   @map("auth_tag")
  expiresAt        DateTime @map("expires_at")
  isViewed         Boolean  @default(false) @map("is_viewed")
  createdAt        DateTime @default(now()) @map("created_at")
  @@map("secrets")
}
```

## Segurança

- Criptografia AES-256-GCM para o conteúdo dos segredos.
- Chave de criptografia armazenada como variável de ambiente (`ENCRYPTION_KEY`).
- Segredo é **deletado** do banco após ser lido (não apenas marcado como lido).
- Expiração automática após 7 dias para segredos não lidos.

## Design (Frontend)

- **Dark theme** premium com efeitos de glassmorphism.
- Tipografia moderna (Google Fonts: Inter).
- Gradientes e micro-animações.
- Página de criação: textarea + seletor de expiração + botão + modal de link.
- Página de visualização: botão de "revelar" antes de mostrar o conteúdo.
- Totalmente responsivo (mobile-first).

## Verificação

1. Criar segredo via interface → verificar link gerado.
2. Acessar link → segredo exibido corretamente.
3. Acessar o mesmo link novamente → mensagem de erro (já visualizado).
4. Aguardar expiração → segredo inacessível.
