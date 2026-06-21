# Sistema FullStack - Catálogo de Jogos, Veículos e Marcas

Este é um projeto fullstack completo composto por uma API backend robusta e um painel administrativo frontend interativo. Ele permite gerenciar usuários, jogos (MongoDB), marcas de veículos (MongoDB) e veículos (MongoDB).

---

## 🛠️ Stack Tecnológica

- **Backend**: Node.js, Express, Prisma (PostgreSQL), Mongoose (MongoDB), Redis & BullMQ (Filas de E-mail), Swagger (Documentação da API), Jest & Supertest (Testes automatizados).
- **Frontend**: React, Tailwind CSS, Vite.
- **Ambiente**: Docker & Docker Compose (PostgreSQL, MongoDB, Redis, API Backend e Frontend React).

---

## 📋 Pré-requisitos

Certifique-se de ter instalado em sua máquina:
1. **Docker** e **Docker Compose**

---

## 🚀 Como Inicializar Tudo em Um Só Comando (Docker)

Toda a infraestrutura do projeto, incluindo os servidores frontend e backend, os bancos de dados e o **povoamento automático dos dados de demonstração** (17 usuários, 7 jogos, 21 veículos e marcas) é inicializada automaticamente.

Basta executar o seguinte comando na raiz do projeto:
```bash
docker-compose up
```

### O que acontece automaticamente ao rodar esse comando:
1. Os bancos de dados PostgreSQL, MongoDB e Redis são inicializados.
2. A API backend baixa as dependências, sincroniza as tabelas do banco de dados (Prisma db push), **detecta se o banco está vazio e popula automaticamente** com a massa de dados atual (de ./database_backup).
3. O servidor backend inicia em `http://localhost:3000`.
4. O frontend React baixa suas dependências e inicia automaticamente.
5. O painel frontend fica disponível imediatamente em `http://localhost:5173`.

---

## 📖 Documentação da API (Swagger)

A documentação interativa com todas as rotas de usuários, jogos, marcas e veículos está integrada via Swagger e pode ser acessada no navegador enquanto os containers estiverem rodando:
🔗 **[http://localhost:3000/api-docs](http://localhost:3000/api-docs)**

---

## 🧪 Testes Automatizados (Desenvolvimento Local)

Se você preferir instalar e rodar localmente para executar a suíte de testes automatizados (Jest e Supertest):

1. Instale as dependências na raiz:
   ```bash
   npm install
   ```
2. Crie um arquivo `.env` copiando o modelo de `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Suba apenas os bancos via docker:
   ```bash
   docker-compose up -d postgres mongodb redis
   ```
4. Execute os testes:
   ```bash
   npm test
   ```
