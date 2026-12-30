import { Wallet } from 'lucide-react'
import { useData } from '../lib/db'
import { metrics } from '../lib/stats'
import { brl } from '../lib/format'
import { Badge, Card, Empty, PageHeader, Spinner, Stat, Table, tdCls, trCls } from '../components/ui'

export default function BillingPage() {
  const { saas, sellers, subs, loading } = useData()
  if (loading) return <Spinner />

  const m = metrics(saas, subs, sellers)

  return (
    <>
      <PageHeader title="Faturamento" subtitle="Receita recorrente, comissões e resultado líquido" />

      {subs.length === 0 ? (
        <Empty title="Sem dados de faturamento" hint="O faturamento aparece quando houver assinaturas ativas." />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="MRR" value={brl(m.mrr)} />
            <Stat label="ARR projetado" value={brl(m.mrr * 12)} hint="MRR × 12" />
            <Stat label="Comissões/mês" value={brl(m.commissions)} hint="a pagar aos vendedores" />
            <Stat label="Receita líquida/mês" value={brl(m.net)} />
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold text-zinc-100">Receita por SaaS</h2>
            <Table head={['SaaS', 'Assinaturas ativas', 'MRR', 'Comissões', 'Líquido']}>
              {m.perSaas.map((x) => (
                <tr key={x.saas.id} className={trCls}>
                  <td className={`${tdCls} font-medium text-zinc-100`}>{x.saas.name}</td>
                  <td className={`${tdCls} num`}>{x.count}</td>
                  <td className={`${tdCls} num`}>{brl(x.mrr)}</td>
                  <td className={`${tdCls} num text-zinc-400`}>{brl(x.commission)}</td>
                  <td className={`${tdCls} num text-emerald-400`}>{brl(x.net)}</td>
                </tr>
              ))}
            </Table>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold text-zinc-100">Comissões por vendedor</h2>
            <Table head={['Vendedor', 'Assinaturas', 'Receita gerada', 'Comissão a pagar']}>
              {m.perSeller.map((x) => (
                <tr key={x.seller.id} className={trCls}>
                  <td className={`${tdCls} font-medium text-zinc-100`}>
                    {x.seller.name}
                    {!x.seller.active && <span className="ml-2"><Badge>Inativo</Badge></span>}
                  </td>
                  <td className={`${tdCls} num`}>{x.count}</td>
                  <td className={`${tdCls} num`}>{brl(x.gross)}</td>
                  <td className={`${tdCls} num text-emerald-400`}>{brl(x.commission)}</td>
                </tr>
              ))}
              {m.noSeller.length > 0 && (
                <tr className={trCls}>
                  <td className={`${tdCls} text-zinc-500`}>Sem vendedor</td>
                  <td className={`${tdCls} num`}>{m.noSeller.length}</td>
                  <td className={`${tdCls} num`}>{brl(m.noSeller.reduce((a, x) => a + x.monthlyValue, 0))}</td>
                  <td className={`${tdCls} num`}>{brl(m.noSellerCommission)}</td>
                </tr>
              )}
            </Table>
          </div>

          <Card className="flex items-start gap-4 border-dashed p-5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-indigo-500/10 text-indigo-400 ring-1 ring-inset ring-indigo-500/20">
              <Wallet size={18} />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Integração Mercado Pago</h3>
              <p className="mt-1 text-sm text-zinc-500">
                Em breve: cobrança automática das assinaturas, webhook de pagamento e atualização
                de status (ativa/inadimplente) direto pelo Mercado Pago.
              </p>
              <Badge tone="indigo">Em breve</Badge>
            </div>
          </Card>
        </div>
      )}
    </>
  )
}
