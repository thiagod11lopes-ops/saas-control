# SaaS Control

Painel de gestão de assinaturas SaaS: clientes, vendedores com comissão configurável por venda e faturamento (integração Mercado Pago planejada).

**Demo:** https://thiagod11lopes-ops.github.io/saas-control/

## Stack

- React 19 + Vite 8 + TypeScript + Tailwind CSS v4
- Firebase (Auth + Firestore) — ou modo demo em `localStorage` quando não configurado
- Deploy: GitHub Pages

## Rodando localmente

```bash
npm install
npm run dev   # http://localhost:5173
```

Sem credenciais Firebase o app entra em **modo demo** (dados de exemplo salvos no navegador).
Para usar o Firebase, copie `.env.example` para `.env.local` e preencha as chaves
(Authentication → E-mail/senha e Cloud Firestore devem estar ativados no projeto).

## Deploy

```bash
npm run deploy   # build + publica na branch gh-pages
```

## Telas

- **Dashboard** — MRR, assinaturas ativas, comissões, receita líquida, MRR por SaaS
- **Assinaturas** — cliente + SaaS + vendedor, comissão % editável por venda
- **SaaS / Clientes / Vendedores** — cadastros completos
- **Faturamento** — receita e comissões consolidadas + placeholder Mercado Pago
