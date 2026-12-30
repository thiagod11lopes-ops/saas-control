import { useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { store, useData } from '../lib/db'
import type { Seller } from '../types'
import { brl, pct } from '../lib/format'
import { metrics } from '../lib/stats'
import { Badge, Btn, Empty, Field, IconBtn, Input, Modal, PageHeader, Table, tdCls, trCls } from '../components/ui'

const emptyForm = { name: '', email: '', defaultCommissionPct: '', active: true }

export default function SellersPage() {
  const { saas, sellers, subs } = useData()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Seller | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [busy, setBusy] = useState(false)

  const m = metrics(saas, subs, sellers)
  const commissionOf = (id: string) => m.perSeller.find((x) => x.seller.id === id)?.commission ?? 0

  const openNew = () => { setEditing(null); setForm(emptyForm); setOpen(true) }
  const openEdit = (s: Seller) => {
    setEditing(s)
    setForm({ name: s.name, email: s.email, defaultCommissionPct: String(s.defaultCommissionPct), active: s.active })
    setOpen(true)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const data = {
        name: form.name.trim(),
        email: form.email.trim(),
        defaultCommissionPct: parseFloat(form.defaultCommissionPct.replace(',', '.')) || 0,
        active: form.active,
      }
      if (editing) await store.update('sellers', editing.id, data)
      else await store.create('sellers', data)
      setOpen(false)
    } finally {
      setBusy(false)
    }
  }

  const remove = async (s: Seller) => {
    const linked = subs.filter((x) => x.sellerId === s.id).length
    if (linked) {
      alert(`"${s.name}" possui ${linked} assinatura(s) vinculada(s). Remova o vínculo nas assinaturas antes de excluir.`)
      return
    }
    if (confirm(`Excluir o vendedor "${s.name}"?`)) await store.remove('sellers', s.id)
  }

  return (
    <>
      <PageHeader
        title="Vendedores"
        subtitle="Quem recebe comissão pelas assinaturas vendidas"
        action={<Btn onClick={openNew}><Plus size={15} /> Novo vendedor</Btn>}
      />

      {sellers.length === 0 ? (
        <Empty title="Nenhum vendedor cadastrado" hint='Clique em "Novo vendedor" para começar.' />
      ) : (
        <Table head={['Nome', 'E-mail', 'Comissão padrão', 'Comissão/mês atual', 'Status', '']}>
          {sellers.map((s) => (
            <tr key={s.id} className={trCls}>
              <td className={`${tdCls} font-medium text-zinc-100`}>{s.name}</td>
              <td className={tdCls}>{s.email || '—'}</td>
              <td className={`${tdCls} num`}>{pct(s.defaultCommissionPct)}</td>
              <td className={`${tdCls} num text-emerald-400`}>{brl(commissionOf(s.id))}</td>
              <td className={tdCls}>{s.active ? <Badge tone="green">Ativo</Badge> : <Badge>Inativo</Badge>}</td>
              <td className={`${tdCls} text-right`}>
                <IconBtn onClick={() => openEdit(s)} title="Editar"><Pencil size={15} /></IconBtn>
                <IconBtn danger onClick={() => remove(s)} title="Excluir"><Trash2 size={15} /></IconBtn>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar vendedor' : 'Novo vendedor'}>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Nome">
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex.: Ana Souza" />
          </Field>
          <Field label="E-mail">
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="ana@vendas.com" />
          </Field>
          <Field label="Comissão padrão (%)">
            <Input required inputMode="decimal" value={form.defaultCommissionPct} onChange={(e) => setForm({ ...form, defaultCommissionPct: e.target.value })} placeholder="20" />
            <p className="mt-1.5 text-xs text-zinc-500">Usada ao criar uma assinatura — pode ser ajustada em cada venda.</p>
          </Field>
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 accent-indigo-500" />
            Vendedor ativo
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Btn type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Btn>
            <Btn type="submit" disabled={busy}>{editing ? 'Salvar' : 'Cadastrar'}</Btn>
          </div>
        </form>
      </Modal>
    </>
  )
}
