# ConectaBambuí

Rede social local e regional para conectar moradores, empresas, criadores de conteúdo, prestadores de serviço, organizações, eventos e notícias de Bambuí e região.

## Stack

**Frontend**
- React 19 + TypeScript
- MUI (Material UI) + Styled Components (engine do MUI configurado para Styled Components)
- React Router DOM
- Axios
- React Icons

**Backend / API**
- PHP 8.3+ (compatível com 8.2, mas produção recomendada 8.3+)
- MySQL 8+
- REST (/api/v1) + JSON padrão
- JWT (access token) + refresh token com rotação e armazenamento seguro (hash) no banco
- Estrutura pronta para cache/filas/escala horizontal

## Estrutura do repositório

```
/
  frontend/                 # React (Vite)
  backend/                  # PHP (Front Controller)
    public/                 # Entry point do Apache
    app/                    # Controllers/Services/Repositories/Middleware
    config/                 # Configuração por arquivo
    routes/                 # Rotas versionadas
    database/               # schema.sql + seeds
    tests/                  # PHPUnit
```

## Como rodar (desenvolvimento)

### 1) Banco de dados

1. Crie um banco MySQL chamado `conectabambui`.
2. Rode o schema:
   - Arquivo: `backend/database/schema.sql`
3. Rode os seeds:
   - Arquivo: `backend/database/seeders/seed.sql`

### 2) Backend (PHP)

1. Copie `backend/.env.example` para `backend/.env` e ajuste as credenciais:

```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=conectabambui
DB_USERNAME=root
DB_PASSWORD=

JWT_SECRET=troque-este-segredo
```

2. Garanta que o Apache (XAMPP) está apontando para `backend/public` como raiz pública, ou acesse via:
   - `http://localhost/<seu-path>/backend/public/api/v1/health`

### 3) Frontend (React)

```
cd frontend
npm install
npm run dev
```

Para integrar com o backend em dev, configure `VITE_API_BASE_URL` (exemplo no Windows):

```
setx VITE_API_BASE_URL "http://localhost/<seu-path>/backend/public/api/v1"
```

Depois reinicie o `npm run dev`.

## Endpoints (MVP atual)

Base: `/api/v1`

**Health**
- `GET /health`

**Auth**
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`

**Feed**
- `GET /feed?cursor=...`
- `POST /posts`

**Perfis**
- `GET /profiles/me`
- `GET /profiles/{handle}`
- `POST /users/me/onboarding`

## Conta seed (local)

Depois de rodar `backend/database/seeders/seed.sql`:

- Email: `admin@conectabambui.local`
- Senha: `Admin123!`
- Usuário: `admin`

## Padrão de resposta JSON

Sucesso:
```json
{ "ok": true, "data": { } }
```

Erro:
```json
{ "ok": false, "error": { "code": "CODE", "message": "Mensagem" } }
```

## Segurança (base já aplicada)

- Password hashing com `PASSWORD_ARGON2ID`
- Tokens de refresh opacos e armazenados como hash (HMAC) no banco
- JWT HS256 com `exp` e validação de assinatura
- Prepared statements (PDO) para proteção contra SQL Injection
- Rate limit em endpoints de autenticação
- Headers de segurança básicos
- CORS e preflight tratados em middleware

## Escalabilidade (como suportar 100k+ usuários)

- **Cache (futuro)**: Redis para sessões, rate limit, feed cache e dados quentes de perfis/páginas
- **Filas (futuro)**: workers para e-mails, notificações, processamento de mídia e moderação assistida
- **CDN + storage desacoplado (futuro)**: mídia (imagens/vídeos) fora do servidor de aplicação
- **Banco**: índices consistentes + replicação para leitura quando necessário; cursores em feed para paginação performática
- **Observabilidade (futuro)**: logs estruturados + métricas + tracing
- **Crescimento horizontal**: API stateless (JWT) com refresh tokens persistidos

## Qualidade

**Frontend**
- `npm run lint`
- `npm run build`

**Backend**
- `composer test` (requer dependências instaladas em `backend/vendor`)

## GitFlow e Conventional Commits

- Branches: `main`, `develop`, `feature/*`, `release/*`, `hotfix/*`
- Conventional Commits: `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`, `style:`

## Roadmap recomendado (próximas entregas)

1. Comentários aninhados + reações (posts/comentários) + denúncias
2. Upload seguro de mídia (imagem/vídeo) + processamento assíncrono
3. Grupos (regras/moderação) e páginas comerciais (catálogo/avaliações)
4. Marketplace com chat comprador/vendedor
5. Notícias locais com perfis jornalísticos e moderação
6. Notificações (in-app e push futuro) e central configurável
7. Sistema de reputação comunitária + gamificação saudável
8. Busca avançada + feed por proximidade + recomendações (estrutura pronta para IA)
