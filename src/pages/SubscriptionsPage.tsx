import { useState, type FormEvent } from 'react'
import { Ban, Pencil, Plus, Trash2, Undo2 } from 'lucide-react'
import { store, useData } from '../lib/db'
import type { Subscription, SubStatus } from '../types'
import { brl, fmtDate, pct, today } from '../lib/format'
import { Badge, Btn, Empty, Field, IconBtn, Input, Modal, PageHeader, Select, Table, tdCls, trCls } from '../components/ui'

interface FormState {
  clientId: string
  saasId: string
  sellerId: string
  monthlyValue: string
  commissionPct: string
  status: SubStatus
  startDate: string
}

const emptyForm: FormState = {
  clientId: '', saasId: '', sellerId: '',
  monthlyValue: '', commissionPct: '0',
  status: 'active', startDate: today(),
}

const statusBadge: Record<SubStatus, { tone: 'green' | 'amber' | 'zinc'; label: string }> = {
  active: { tone: 'green', label: 'Ativa' },
  trial: { tone: 'amber', label: 'Trial' },
  canceled: { tone: 'zinc', label: 'Cancelada' },
}

export default function SubscriptionsPage() {
  const { saas, clients, sellers, subs } = useData()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Subscription | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [busy, setBusy] = useState(false)

  const name = (list: { id: string; name: string }[], id: string) =>
    list.find((x) => x.id === id)?.name ?? '—'

  const openNew = () => { setEditing(null); setForm(emptyForm); setOpen(true) }
  const openEdit = (s: Subscription) => {
    setEditing(s)
    setForm({
      clientId: s.clientId, saasId: s.saasId, sellerId: s.sellerId ?? '',
      monthlyValue: String(s.monthlyValue), commissionPct: String(s.commissionPct),
      status: s.status, startDate: s.startDate,
    })
    setOpen(true)
  }

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    const next = { ...form, [k]: v }
    if (k === 'saasId') {
      const s = saas.find((x) => x.id === v)
      if (s) next.monthlyValue = String(s.price)
    }
    if (k === 'sellerId') {
      const sl = sellers.find((x) => x.id === v)
      next.commissionPct = sl ? String(sl.defaultCommissionPct) : '0'
    }
    setForm(next)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const data = {
        clientId: form.clientId,
        saasId: form.saasId,
        sellerId: form.sellerId || null,
        monthlyValue: parseFloat(form.monthlyValue.replace(',', '.')) || 0,
        commissionPct: parseFloat(form.commissionPct.replace(',', '.')) || 0,
        status: form.status,
        startDate: form.startDate,
        canceledAt: form.status === 'canceled' ? (editing?.canceledAt ?? today()) : null,
      }
      if (editing) await store.update('subscriptions', editing.id, data)
      else await store.create('subscriptions', data)
      setOpen(false)
    } finally {
      setBusy(false)
    }
  }

  const cancel = async (s: Subscription) => {
    if (confirm(`Cancelar a assinatura de "${name(clients, s.clientId)}"?`))
      await store.update('subscriptions', s.id, { status: 'canceled', canceledAt: today() })
  }
  const reactivate = (s: Subscription) =>
    store.update('subscriptions', s.id, { status: 'active', canceledAt: null })
  const remove = async (s: Subscription) => {
    if (confirm('Excluir esta assinatura do histórico?')) await store.remove('subscriptions', s.id)
  }

  const canCreate = clients.length > 0 && saas.length > 0

  return (
    <>
      <PageHeader
        title="Assinaturas"
        subtitle="Vínculo entre cliente, SaaS e vendedor — com comissão por venda"
        action={<Btn onClick={openNew} disabled={!canCreate}><Plus size={15} /> Nova assinatura</Btn>}
      />

      {!canCreate ? (
        <Empty
          title="Cadastre um SaaS e um cliente primeiro"
          hint="Assinaturas ligam clientes aos seus produtos — e opcionalmente a um vendedor comissionado."
        />
      ) : subs.length === 0 ? (
        <Empty title="Nenhuma assinatura ainda" hint='Clique em "Nova assinatura" para registrar a primeira venda.' />
      ) : (
        <Table head={['Cliente', 'SaaS', 'Vendedor', 'Valor/mês', 'Comissão', 'Início', 'Status', '']}>
          {subs.map((s) => {
            const st = statusBadge[s.status]
            return (
              <tr key={s.id} className={trCls}>
                <td className={`${tdCls} font-medium text-zinc-100`}>{name(clients, s.clientId)}</td>
                <td className={tdCls}>{name(saas, s.saasId)}</td>
                <td className={tdCls}>{s.sellerId ? name(sellers, s.sellerId) : <span className="text-zinc-600">—</span>}</td>
                <td className={`${tdCls} num`}>{brl(s.monthlyValue)}</td>
                <td className={`${tdCls} num`}>
                  {pct(s.commissionPct)}
                  <span className="ml-1.5 text-xs text-emerald-400">{brl((s.monthlyValue * s.commissionPct) / 100)}</span>
                </td>
                <td className={`${tdCls} num whitespace-nowrap`}>{fmtDate(s.startDate)}</td>
                <td className={tdCls}><Badge tone={st.tone}>{st.label}</Badge></td>
                <td className={`${tdCls} text-right whitespace-nowrap`}>
                  <IconBtn onClick={() => openEdit(s)} title="Editar"><Pencil size={15} /></IconBtn>
                  {s.status !== 'canceled' ? (
                    <IconBtn onClick={() => cancel(s)} title="Cancelar assinatura"><Ban size={15} /></IconBtn>
                  ) : (
                    <IconBtn onClick={() => reactivate(s)} title="Reativar"><Undo2 size={15} /></IconBtn>
                  )}
                  <IconBtn danger onClick={() => remove(s)} title="Excluir"><Trash2 size={15} /></IconBtn>
                </td>
              </tr>
            )
          })}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar assinatura' : 'Nova assinatura'} wide>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Cliente">
              <Select required value={form.clientId} onChange={(e) => set('clientId', e.target.value)}>
                <option value="">Selecione…</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            <Field label="SaaS">
              <Select required value={form.saasId} onChange={(e) => set('saasId', e.target.value)}>
                <option value="">Selecione…</option>
                {saas.filter((s) => s.active || s.id === form.saasId).map((s) => (
                  <option key={s.id} value={s.id}>{s.name} — {brl(s.price)}/mês</option>
                ))}
              </Select>
            </Field>
            <Field label="Vendedor (opcional)">
              <Select value={form.sellerId} onChange={(e) => set('sellerId', e.target.value)}>
                <option value="">Sem vendedor</option>
                {sellers.filter((s) => s.active || s.id === form.sellerId).map((s) => (
                  <option key={s.id} value={s.id}>{s.name} — {pct(s.defaultCommissionPct)}</option>
                ))}
              </Select>
            </Field>
            <Field label="Status">
              <Select value={form.status} onChange={(e) => set('status', e.target.value as SubStatus)}>
                <option value="active">Ativa</option>
                <option value="trial">Trial</option>
                <option value="canceled">Cancelada</option>
              </Select>
            </Field>
            <Field label="Valor mensal (R$)">
              <Input required inputMode="decimal" value={form.monthlyValue} onChange={(e) => set('monthlyValue', e.target.value)} placeholder="149,90" />
            </Field>
            <Field label="Comissão do vendedor (%)">
              <Input required inputMode="decimal" value={form.commissionPct} onChange={(e) => set('commissionPct', e.target.value)} placeholder="20" />
            </Field>
            <Field label="Início da assinatura">
              <Input type="date" required value={form.startDate} onChange={(e) => set('startDate', e.target.value)} />
            </Field>
          </div>
          <p className="text-xs text-zinc-500">
            Comissão mensal desta assinatura:{' '}
            <span className="num font-medium text-emerald-400">
              {brl(((parseFloat(form.monthlyValue.replace(',', '.')) || 0) * (parseFloat(form.commissionPct.replace(',', '.')) || 0)) / 100)}
            </span>
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Btn type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Btn>
            <Btn type="submit" disabled={busy}>{editing ? 'Salvar' : 'Cadastrar'}</Btn>
          </div>
        </form>
      </Modal>
    </>
  )
}
