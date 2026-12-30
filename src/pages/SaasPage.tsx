import { useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { store, useData } from '../lib/db'
import type { Saas } from '../types'
import { brl } from '../lib/format'
import { Badge, Btn, Empty, Field, IconBtn, Input, Modal, PageHeader, Table, tdCls, Textarea, trCls } from '../components/ui'

const emptyForm = { name: '', description: '', price: '', active: true }

export default function SaasPage() {
  const { saas, subs } = useData()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Saas | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [busy, setBusy] = useState(false)

  const activeCount = (id: string) => subs.filter((s) => s.saasId === id && s.status !== 'canceled').length

  const openNew = () => { setEditing(null); setForm(emptyForm); setOpen(true) }
  const openEdit = (s: Saas) => {
    setEditing(s)
    setForm({ name: s.name, description: s.description, price: String(s.price), active: s.active })
    setOpen(true)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const data = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: parseFloat(form.price.replace(',', '.')) || 0,
        active: form.active,
      }
      if (editing) await store.update('saas', editing.id, data)
      else await store.create('saas', data)
      setOpen(false)
    } finally {
      setBusy(false)
    }
  }

  const remove = async (s: Saas) => {
    const linked = subs.filter((x) => x.saasId === s.id).length
    if (linked) {
      alert(`"${s.name}" possui ${linked} assinatura(s) vinculada(s). Cancele-as antes de excluir.`)
      return
    }
    if (confirm(`Excluir o SaaS "${s.name}"?`)) await store.remove('saas', s.id)
  }

  return (
    <>
      <PageHeader
        title="SaaS"
        subtitle="Produtos que você comercializa por assinatura"
        action={<Btn onClick={openNew}><Plus size={15} /> Novo SaaS</Btn>}
      />

      {saas.length === 0 ? (
        <Empty title="Nenhum SaaS cadastrado" hint='Clique em "Novo SaaS" para cadastrar seu primeiro produto.' />
      ) : (
        <Table head={['Nome', 'Preço/mês', 'Assinaturas', 'Status', '']}>
          {saas.map((s) => (
            <tr key={s.id} className={trCls}>
              <td className={tdCls}>
                <p className="font-medium text-zinc-100">{s.name}</p>
                {s.description && <p className="mt-0.5 max-w-xs truncate text-xs text-zinc-500">{s.description}</p>}
              </td>
              <td className={`${tdCls} num`}>{brl(s.price)}</td>
              <td className={`${tdCls} num`}>{activeCount(s.id)}</td>
              <td className={tdCls}>{s.active ? <Badge tone="green">Ativo</Badge> : <Badge>Inativo</Badge>}</td>
              <td className={`${tdCls} text-right`}>
                <IconBtn onClick={() => openEdit(s)} title="Editar"><Pencil size={15} /></IconBtn>
                <IconBtn danger onClick={() => remove(s)} title="Excluir"><Trash2 size={15} /></IconBtn>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar SaaS' : 'Novo SaaS'}>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Nome">
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex.: CRM Vendas" />
          </Field>
          <Field label="Preço mensal (R$)">
            <Input required inputMode="decimal" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="149,90" />
          </Field>
          <Field label="Descrição">
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Opcional" />
          </Field>
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 accent-indigo-500" />
            Produto ativo (disponível para novas assinaturas)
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
