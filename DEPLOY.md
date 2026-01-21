# Guia de Deploy na Vercel - SubControl

Este guia fornece instruções passo a passo para fazer o deploy do projeto SubControl na plataforma Vercel.

## Pré-requisitos

- Conta na [Vercel](https://vercel.com)
- Conta no [GitHub](https://github.com) (recomendado) ou repositório Git
- Projeto Supabase configurado e rodando
- Node.js instalado localmente (para testes)

## Método 1: Deploy via Vercel Dashboard (Recomendado)

### Passo 1: Preparar o Repositório

1. Certifique-se de que seu código está em um repositório Git (GitHub, GitLab, ou Bitbucket)
2. Faça commit de todas as alterações:
   ```bash
   git add .
   git commit -m "Preparar projeto para deploy na Vercel"
   git push origin main
   ```

### Passo 2: Importar Projeto na Vercel

1. Acesse [vercel.com](https://vercel.com) e faça login
2. Clique em **"Add New..."** → **"Project"**
3. Selecione seu repositório Git
4. Configure o projeto:
   - **Framework Preset**: Vite
   - **Root Directory**: `subcontrol` (se necessário)
   - **Build Command**: `npm run build` (já configurado)
   - **Output Directory**: `dist` (já configurado)

### Passo 3: Configurar Variáveis de Ambiente

Na seção **Environment Variables**, adicione:

| Name | Value |
|------|-------|
| `VITE_SUPABASE_URL` | Sua URL do Supabase (ex: `https://xxxxx.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Sua chave anon do Supabase |
| `GEMINI_API_KEY` | Sua chave da API Gemini (se necessário) |

> **💡 Dica**: Você pode encontrar essas credenciais no painel do Supabase:
> - Acesse seu projeto no Supabase
> - Vá em **Project Settings** → **API**
> - Copie **Project URL** e **anon public key**

### Passo 4: Deploy

1. Clique em **"Deploy"**
2. Aguarde o build completar (geralmente 1-2 minutos)
3. Acesse a URL fornecida pela Vercel

## Método 2: Deploy via Vercel CLI

### Passo 1: Instalar Vercel CLI

```bash
npm install -g vercel
```

### Passo 2: Login

```bash
vercel login
```

### Passo 3: Deploy

```bash
cd c:\Users\Pichau\Downloads\subcontrol\subcontrol
vercel
```

Siga as instruções interativas:
- **Set up and deploy**: Yes
- **Which scope**: Selecione sua conta
- **Link to existing project**: No (primeira vez)
- **Project name**: subcontrol (ou outro nome)
- **Directory**: `./`
- **Override settings**: No

### Passo 4: Configurar Variáveis de Ambiente via CLI

```bash
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY
vercel env add GEMINI_API_KEY
```

Para cada comando, cole o valor correspondente quando solicitado.

### Passo 5: Deploy em Produção

```bash
vercel --prod
```

## Configuração de Domínio Customizado (Opcional)

1. No dashboard da Vercel, vá em **Settings** → **Domains**
2. Adicione seu domínio customizado
3. Configure os registros DNS conforme instruções da Vercel

## Verificação Pós-Deploy

Após o deploy, verifique:

### ✅ Checklist de Verificação

- [ ] A aplicação carrega sem erros
- [ ] Todas as rotas funcionam (Login, Dashboard, Customers, Plans, etc.)
- [ ] Não há erros 404 ao acessar URLs diretamente
- [ ] A conexão com Supabase está funcionando
- [ ] Console do navegador não mostra erros críticos
- [ ] Funcionalidades de CRUD estão operacionais

### Testar Rotas

Acesse diretamente cada rota para garantir que o SPA routing está funcionando:

```
https://seu-projeto.vercel.app/
https://seu-projeto.vercel.app/login
https://seu-projeto.vercel.app/dashboard
https://seu-projeto.vercel.app/customers
https://seu-projeto.vercel.app/plans
https://seu-projeto.vercel.app/subscriptions
https://seu-projeto.vercel.app/payments
```

## Troubleshooting

### Erro: "404 - Page Not Found" ao acessar rotas

**Causa**: Configuração de rewrites não está funcionando.

**Solução**: Verifique se o arquivo `vercel.json` está presente e correto na raiz do projeto.

### Erro: "Supabase client error" ou conexão falha

**Causa**: Variáveis de ambiente não configuradas corretamente.

**Solução**:
1. Vá em **Project Settings** → **Environment Variables** na Vercel
2. Verifique se `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` estão corretas
3. Faça um novo deploy após corrigir

### Build falha com erro de TypeScript

**Causa**: Erros de tipo no código.

**Solução**:
1. Execute `npm run build` localmente para reproduzir o erro
2. Corrija os erros de TypeScript
3. Faça commit e push das correções

### Assets não carregam ou erro CORS

**Causa**: Configuração de headers ou paths incorretos.

**Solução**: Verifique a configuração de headers no `vercel.json` e os imports de assets no código.

## Atualizações Futuras

Para fazer deploy de novas alterações:

1. **Com Git integrado**: Simplesmente faça push para o branch principal
   ```bash
   git add .
   git commit -m "Suas alterações"
   git push origin main
   ```
   A Vercel fará deploy automaticamente.

2. **Com Vercel CLI**: Execute `vercel --prod` novamente

## Rollback

Se precisar voltar para uma versão anterior:

1. Acesse o dashboard da Vercel
2. Vá em **Deployments**
3. Encontre o deploy anterior que funcionava
4. Clique nos três pontos → **Promote to Production**

## Recursos Adicionais

- [Documentação Vercel](https://vercel.com/docs)
- [Documentação Vite](https://vitejs.dev/guide/)
- [Documentação Supabase](https://supabase.com/docs)
- [Vercel CLI Reference](https://vercel.com/docs/cli)

## Suporte

Se encontrar problemas:
1. Verifique os logs de build na Vercel
2. Consulte a documentação oficial
3. Verifique o console do navegador para erros JavaScript
