# Guia de Deploy no Render

## Pré-requisitos

- Conta no [Render](https://render.com) (gratuita ou paga)
- Repositório no GitHub ou GitLab com o código deste projeto
- Banco de dados MySQL externo (opções abaixo)

---

## Opções de Banco de Dados MySQL

O Render **não oferece MySQL nativo** no plano gratuito. Use uma das opções externas:

| Serviço | Plano Gratuito | Observação |
|---|---|---|
| [PlanetScale](https://planetscale.com) | Sim (5 GB) | MySQL compatível, recomendado |
| [Railway](https://railway.app) | Sim (limitado) | MySQL nativo |
| [Aiven](https://aiven.io) | Sim (trial) | MySQL gerenciado |
| [Clever Cloud](https://www.clever-cloud.com) | Sim (256 MB) | MySQL simples |

---

## Passo a Passo

### 1. Preparar o Repositório

```bash
# Inicializar git no diretório do projeto
git init
git add .
git commit -m "Initial commit: Admin Panel ready for Render"

# Adicionar repositório remoto (GitHub)
git remote add origin https://github.com/seu-usuario/admin-panel.git
git branch -M main
git push -u origin main
```

### 2. Criar o Banco de Dados

**Usando PlanetScale (recomendado):**
1. Acesse https://planetscale.com e crie uma conta
2. Crie um novo database
3. Vá em **"Connect"** e selecione **"Node.js"**
4. Copie a connection string no formato: `mysql://user:pass@host/db?ssl={"rejectUnauthorized":true}`

**Executar migrations:**
```bash
# Localmente, com a DATABASE_URL do PlanetScale
DATABASE_URL="sua-connection-string" pnpm db:push
```

### 3. Criar o Serviço no Render

1. Acesse https://render.com e faça login
2. Clique em **"New +"** → **"Web Service"**
3. Conecte seu repositório GitHub/GitLab
4. Selecione o repositório `admin-panel`
5. Configure:
   - **Name:** `admin-panel` (ou o nome que preferir)
   - **Region:** Oregon (US West) ou o mais próximo
   - **Branch:** `main`
   - **Runtime:** `Node`
   - **Build Command:** `pnpm install && pnpm build`
   - **Start Command:** `node dist/index.js`
6. Clique em **"Advanced"** para configurar variáveis de ambiente

### 4. Configurar Variáveis de Ambiente

No painel do Render, em **"Environment"**, adicione:

| Variável | Valor | Obrigatório |
|---|---|---|
| `DATABASE_URL` | `mysql://user:pass@host:port/db` | Sim |
| `NODE_ENV` | `production` | Sim |
| `JWT_SECRET` | (gere um valor aleatório) | Sim |
| `PORT` | `3000` | Não (Render define automaticamente) |

**Gerar JWT_SECRET seguro:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 5. Deploy

1. Clique em **"Create Web Service"**
2. O Render irá:
   - Clonar o repositório
   - Executar `pnpm install && pnpm build`
   - Iniciar com `node dist/index.js`
3. Aguarde o deploy (geralmente 3-5 minutos)
4. Acesse a URL fornecida pelo Render: `https://admin-panel-xxxx.onrender.com`

---

## Usando o render.yaml (Deploy Automático)

O arquivo `render.yaml` já está configurado no projeto. Para usá-lo:

1. No Render, clique em **"New +"** → **"Blueprint"**
2. Conecte seu repositório
3. O Render detectará o `render.yaml` automaticamente
4. Configure as variáveis de ambiente marcadas como `sync: false`

---

## Estrutura do Projeto

```
dist/
  index.js        ← Servidor Node.js compilado
  public/         ← Frontend React compilado (servido pelo Express)
    index.html
    assets/
    bradesco.html ← Página do cliente (servida em /cliente)
    __bridge__/   ← Scripts de captura injetados
```

---

## Troubleshooting

### Erro: "DATABASE_URL is required"
Configure a variável `DATABASE_URL` nas variáveis de ambiente do Render.

### Erro: "Could not find the build directory"
Verifique se o build foi executado com sucesso nos logs do Render.

### Servidor não inicia
Verifique os logs em **"Logs"** no painel do Render. Certifique-se de que `NODE_ENV=production` está configurado.

### Socket.IO não conecta
O Render suporta WebSockets no plano pago. No plano gratuito, WebSockets podem ser instáveis. Considere upgrade para o plano **Starter** ($7/mês).

---

## Notas Importantes

- **Plano Gratuito do Render:** O serviço hiberna após 15 minutos de inatividade. Para produção, use o plano pago.
- **WebSockets:** Funcionam melhor no plano pago do Render.
- **Persistência de Sessões:** As sessões ficam em memória (Map). Ao reiniciar o servidor, as sessões são perdidas. Para persistência, configure o `DATABASE_URL`.

---

**Versão:** 1.0.0
**Última atualização:** 15/05/2026
