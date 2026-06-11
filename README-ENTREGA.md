# Chronos Pomodoro — Autenticação Real (Prática 03)

## O que foi implementado

### Backend (`pomodoro-api`)
- **Cadastro** (`POST /auth/register`): cria conta com nome, e-mail e senha. A senha nunca é armazenada em texto puro — usa **bcryptjs** com 12 rounds.
- **Login** (`POST /auth/login`): valida credenciais e retorna um **JWT** com validade de 7 dias.
- **Recuperação de senha** (`POST /auth/forgot-password`): gera token temporário (1h) e imprime no console da API. Em desenvolvimento, retorna `devResetToken` no body para facilitar o teste.
- **Redefinição de senha** (`POST /auth/reset-password`): valida o token e salva a nova senha com hash.
- **Proteção das rotas** `/settings` e `/tasks`: middleware `authMiddleware` verifica o JWT em cada requisição. Cada usuário acessa apenas seus próprios dados.
- Banco atualizado: modelo `User` com `passwordHash`, `resetToken`, `resetTokenExpiresAt`; `Settings` e `Task` com `userId` (Foreign Key com Cascade Delete).

### Frontend (`chronos-pomodoro`)
- **Tela de Login + Cadastro**: formulário com abas, validação mínima e feedback de erro/sucesso via toast.
- **Fluxo "Esqueci minha senha"**: página `/forgot-password` envia o pedido à API; em ambiente dev, exibe o token e um link direto para redefinição.
- **Tela "Nova senha"**: página `/reset-password?token=...` confirma o token e salva a nova senha.
- **Proteção de rotas**: `ProtectedRoute` redireciona para `/` se não autenticado; `PublicOnlyRoute` redireciona para `/home` se já autenticado — inclusive ao tentar abrir rotas diretamente pela URL.
- **Boas-vindas**: na tela Home exibe _"Olá, {nome}! 👋"_ com o nome do usuário logado.
- **Logout** no menu (ícone de saída): encerra a sessão e redireciona para o login.
- **JWT persistido em `sessionStorage`**: expira ao fechar a aba/browser.
- Adapters (`settingsAdapter`, `tasksAdapter`) enviam o header `Authorization: Bearer <token>` em todas as chamadas protegidas e fazem logout automático em caso de token expirado (HTTP 401).

---

## Como subir o projeto

### Pré-requisitos
- Node.js ≥ 18
- MySQL rodando localmente (porta 3306)

### 1. Configurar variáveis de ambiente

#### API
```bash
cd Pomodorologin-revisado/pomodoro-api
cp .env.example .env
```
Edite o `.env` gerado:
```
DATABASE_URL="mysql://root:SUA_SENHA@localhost:3306/pomodoro_db"
JWT_SECRET="coloque-uma-string-longa-e-aleatoria-aqui"
PORT=3333
```

#### Frontend
```bash
cd Pomodorologin-revisado/chronos-pomodoro
cp .env.example .env
# .env já vem com: VITE_API_URL=http://localhost:3333
```

### 2. Instalar dependências e rodar migrations

```bash
# Terminal 1 — API
cd Pomodorologin-revisado/pomodoro-api
npm install
npx prisma migrate dev --name auth
npm run dev
# API rodando em http://localhost:3333
```

```bash
# Terminal 2 — Frontend
cd Pomodorologin-revisado/chronos-pomodoro
npm install
npm run dev
# App rodando em http://localhost:5173
```

---

## Como testar os fluxos principais

### Cadastro
1. Acesse `http://localhost:5173`
2. Clique na aba **Cadastrar**
3. Preencha nome, e-mail e senha (≥ 6 caracteres) → **Criar conta**
4. Redirecionado para a Home com a mensagem "Olá, {nome}! 👋"

### Login
1. Acesse `http://localhost:5173` (ou faça logout)
2. Aba **Entrar** → informe e-mail e senha cadastrados → **Entrar**
3. Redirecionado para Home

### Uso do app (Pomodoro)
- Configurações e tarefas são salvas por usuário no banco MySQL
- Tente abrir `http://localhost:5173/home` sem estar logado → redirecionado para `/`

### Recuperação de senha
1. Clique em **Esqueci minha senha** na tela de login
2. Informe o e-mail cadastrado → **Enviar instruções**
3. O token aparece na tela (ambiente dev) e também no console da API (`npm run dev`)
4. Clique no link exibido ou acesse `/reset-password?token=TOKEN`
5. Defina a nova senha → **Redefinir senha** → redirecionado para login

### Logout
- Clique no ícone de saída (↪) no menu superior
- Sessão encerrada, redirecionado para `/`
- Tentar acessar `/home`, `/history/` ou `/settings/` redireciona de volta para login

### Tentativa de acesso sem login
- Abra `http://localhost:5173/history/` ou `/settings/` sem estar logado
- Redirecionado automaticamente para `/` (login)

---

## Variáveis de ambiente necessárias

| Arquivo | Variável | Descrição |
|---|---|---|
| `pomodoro-api/.env` | `DATABASE_URL` | Connection string MySQL |
| `pomodoro-api/.env` | `JWT_SECRET` | Segredo para assinar os JWTs |
| `pomodoro-api/.env` | `PORT` | Porta da API (padrão: 3333) |
| `chronos-pomodoro/.env` | `VITE_API_URL` | URL base da API (padrão: http://localhost:3333) |

> **Nota sobre envio de e-mail:** Em ambiente de laboratório, o token de recuperação de senha é exibido diretamente na tela e no console da API (variável `devResetToken` retornada pela rota `/auth/forgot-password` quando `NODE_ENV !== 'production'`). Não é necessário configurar um provedor de e-mail real para testar o fluxo completo.
