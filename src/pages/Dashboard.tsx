import { Link } from 'react-router-dom'
import { useData } from '../lib/db'
import { metrics } from '../lib/stats'
import { brl, fmtDate } from '../lib/format'
import { Badge, Card, Empty, PageHeader, Stat, Spinner, tdCls, Table, trCls } from '../components/ui'

const statusLabel = { active: 'Ativa', trial: 'Trial', canceled: 'Cancelada' } as const
const statusTone = { active: 'green', trial: 'amber', canceled: 'zinc' } as const

export default function Dashboard() {
  const { saas, clients, sellers, subs, loading } = useData()
  if (loading) return <Spinner />

  const m = metrics(saas, subs, sellers)
  const maxMrr = Math.max(...m.perSaas.map((x) => x.mrr), 1)
  const name = (list: { id: string; name: string }[], id?: string | null) =>
    list.find((x) => x.id === id)?.name ?? '—'

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Visão geral do seu negócio de assinaturas" />

      {subs.length === 0 ? (
        <Empty
          title="Nenhuma assinatura registrada ainda"
          hint='Cadastre um SaaS, um cliente e depois crie a primeira assinatura em "Assinaturas".'
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="MRR" value={brl(m.mrr)} hint="receita mensal recorrente" />
            <Stat label="Assinaturas ativas" value={String(m.active.length)} hint={m.trial.length ? `+ ${m.trial.length} em trial` : undefined} />
            <Stat label="Comissões/mês" value={brl(m.commissions)} hint="a pagar aos vendedores" />
            <Stat label="Receita líquida" value={brl(m.net)} hint="MRR menos comissões" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="mb-4 text-sm font-semibold text-zinc-100">MRR por SaaS</h2>
              {m.perSaas.every((x) => x.mrr === 0) ? (
                <p className="text-sm text-zinc-500">Nenhuma receita ativa.</p>
              ) : (
                <div className="space-y-3">
                  {m.perSaas.filter((x) => x.mrr > 0).map((x) => (
                    <div key={x.saas.id}>
                      <div className="mb-1 flex items-baseline justify-between text-sm">
                        <span className="font-medium text-zinc-300">
                          {x.saas.name}
                          <span className="ml-2 text-xs text-zinc-500">{x.count} assinatura{x.count === 1 ? '' : 's'}</span>
                        </span>
                        <span className="num text-zinc-100">{brl(x.mrr)}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-zinc-800">
                        <div
                          className="h-1.5 rounded-full bg-indigo-500 transition-[width] duration-500"
                          style={{ width: `${(x.mrr / maxMrr) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="mb-4 text-sm font-semibold text-zinc-100">Comissões por vendedor</h2>
              {m.perSeller.every((x) => x.commission === 0) ? (
                <p className="text-sm text-zinc-500">Nenhuma comissão ativa.</p>
              ) : (
                <div className="space-y-3">
                  {m.perSeller.filter((x) => x.commission > 0).map((x) => (
                    <div key={x.seller.id} className="flex items-baseline justify-between text-sm">
                      <span className="font-medium text-zinc-300">
                        {x.seller.name}
                        <span className="ml-2 text-xs text-zinc-500">{x.count} venda{x.count === 1 ? '' : 's'}</span>
                      </span>
                      <span className="num text-emerald-400">{brl(x.commission)}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-100">Últimas assinaturas</h2>
              <Link to="/assinaturas" className="text-xs text-indigo-400 transition-colors hover:text-indigo-300">
                Ver todas →
              </Link>
            </div>
            <Table head={['Cliente', 'SaaS', 'Vendedor', 'Valor/mês', 'Início', 'Status']}>
              {subs.slice(0, 5).map((s) => (
                <tr key={s.id} className={trCls}>
                  <td className={`${tdCls} font-medium text-zinc-100`}>{name(clients, s.clientId)}</td>
                  <td className={tdCls}>{name(saas, s.saasId)}</td>
                  <td className={tdCls}>{name(sellers, s.sellerId)}</td>
                  <td className={`${tdCls} num`}>{brl(s.monthlyValue)}</td>
                  <td className={`${tdCls} num`}>{fmtDate(s.startDate)}</td>
                  <td className={tdCls}><Badge tone={statusTone[s.status]}>{statusLabel[s.status]}</Badge></td>
                </tr>
              ))}
            </Table>
          </div>
        </div>
      )}
    </>
  )
}
