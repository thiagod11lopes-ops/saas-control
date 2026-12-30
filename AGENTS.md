# SaaS Control

Painel de gestão de SaaS: clientes assinantes, vendedores com comissão por assinatura e faturamento (integração Mercado Pago planejada).

## Stack

- React 19 + Vite 8 + TypeScript + Tailwind CSS v4 (plugin `@tailwindcss/vite`)
- Firebase (Auth + Firestore) **ou** modo demo em `localStorage` quando `.env.local` não tem `VITE_FIREBASE_API_KEY`
- react-router-dom 7, lucide-react

## Comandos

- `npm run dev` — dev server (http://localhost:5173)
- `npm run typecheck` — `tsc --noEmit`
- `npm run build` — build de produção

## Estrutura

- `src/lib/firebase.ts` — init do Firebase; exporta `isDemo` quando sem config
- `src/lib/db.ts` — camada de dados: `store` (Firestore ou LocalStore com seed demo) + hooks `useCollection`/`useData`
- `src/lib/stats.ts` — `metrics()` agrega MRR, comissões, por-SaaS e por-vendedor
- `src/lib/format.ts` — `brl`, `pct`, `fmtDate`, `today`
- `src/context/AuthContext.tsx` — auth Firebase (email/senha) ou login demo
- `src/components/ui.tsx` — design system (Btn, Input, Modal, Table, Badge, Stat…)
- `src/components/Layout.tsx` — sidebar colapsável + shell
- `src/pages/` — Login, Dashboard, SaasPage, ClientsPage, SellersPage, SubscriptionsPage, BillingPage

## Coleções (Firestore / localStorage)

`saas`, `clients`, `sellers`, `subscriptions` — ver `src/types.ts`.
Comissão é calculada por assinatura (`monthlyValue × commissionPct`), não pelo padrão do vendedor.

## Firebase

1. Criar projeto em console.firebase.google.com
2. Ativar Authentication → E-mail/senha e Cloud Firestore
3. Preencher `.env.local` conforme `.env.example`

## Estilo visual

Dark-first estilo Linear/Vercel: fundo `zinc-950`, painéis `zinc-900`, bordas 1px `zinc-800`,
acento índigo apenas em ações/foco; verde/âmbar/zinc reservados a status. Fonte Inter, `tabular-nums` em valores.
