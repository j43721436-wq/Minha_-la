# Minha IA Pessoal

Assistente de IA em formato de app (PWA) para celular: chat com Gemini, memória de livros e arquivos (Supabase) e notícias ao vivo (Tavily).

## Estrutura
```
frontend/   visual do chat (index.html, style.css, app.js, manifest.json, sw.js, ícones)
backend/    servidor Node.js (server.js, package.json, supabase.sql, .env.example)
```

## 1. Banco (Supabase)
1. Crie um projeto grátis em supabase.com.
2. Abra o SQL Editor, cole o conteúdo de `backend/supabase.sql` e rode.
3. Em Settings > API, copie a URL do projeto e a chave secreta (service_role).

## 2. Rodar no computador
```
cd backend
cp .env.example .env     # preencha as chaves no .env
npm install
npm start
```
Em outro terminal: `npx serve frontend` e abra o endereço mostrado.

## 3. Publicar
**Backend (Render, Railway ou similar)**
- Root Directory: `backend` · Build: `npm install` · Start: `npm start`
- Coloque as variáveis do `.env.example` no painel do serviço (nunca no código).
- Depois de publicar o frontend, preencha `FRONTEND_ORIGIN` com o endereço dele.

**Frontend (Vercel, Netlify ou GitHub Pages)**
- Publique a pasta `frontend`.
- Abra `frontend/app.js` e troque `API_URL` pelo link do backend publicado.
- Abra o site no Chrome do celular e use "Instalar app".

## Segurança
- Nunca suba o arquivo `.env` nem compartilhe as chaves.
- A senha do app (`APP_ACCESS_TOKEN`) é digitada no próprio app e fica só no aparelho.
- Depois de editar o frontend, aumente o número de `CACHE_NAME` em `frontend/sw.js` (v5, v6...) para o celular baixar a versão nova.
