import { useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { store, useData } from '../lib/db'
import type { Client } from '../types'
import { Badge, Btn, Empty, Field, IconBtn, Input, Modal, PageHeader, Table, tdCls, Textarea, trCls } from '../components/ui'

const emptyForm = { name: '', email: '', phone: '', company: '', notes: '' }

export default function ClientsPage() {
  const { clients, subs } = useData()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [busy, setBusy] = useState(false)

  const subCount = (id: string) => subs.filter((s) => s.clientId === id && s.status !== 'canceled').length

  const openNew = () => { setEditing(null); setForm(emptyForm); setOpen(true) }
  const openEdit = (c: Client) => {
    setEditing(c)
    setForm({ name: c.name, email: c.email, phone: c.phone, company: c.company, notes: c.notes })
    setOpen(true)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const data = {
        name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(),
        company: form.company.trim(), notes: form.notes.trim(),
      }
      if (editing) await store.update('clients', editing.id, data)
      else await store.create('clients', data)
      setOpen(false)
    } finally {
      setBusy(false)
    }
  }

  const remove = async (c: Client) => {
    const linked = subs.filter((x) => x.clientId === c.id).length
    if (linked) {
      alert(`"${c.name}" possui ${linked} assinatura(s) vinculada(s). Cancele-as antes de excluir.`)
      return
    }
    if (confirm(`Excluir o cliente "${c.name}"?`)) await store.remove('clients', c.id)
  }

  return (
    <>
      <PageHeader
        title="Clientes"
        subtitle="Empresas e pessoas que assinam seus SaaS"
        action={<Btn onClick={openNew}><Plus size={15} /> Novo cliente</Btn>}
      />

      {clients.length === 0 ? (
        <Empty title="Nenhum cliente cadastrado" hint='Clique em "Novo cliente" para começar.' />
      ) : (
        <Table head={['Nome', 'E-mail', 'Telefone', 'Empresa', 'Assinaturas', '']}>
          {clients.map((c) => (
            <tr key={c.id} className={trCls}>
              <td className={`${tdCls} font-medium text-zinc-100`}>{c.name}</td>
              <td className={tdCls}>{c.email || '—'}</td>
              <td className={tdCls}>{c.phone || '—'}</td>
              <td className={tdCls}>{c.company || '—'}</td>
              <td className={`${tdCls} num`}>
                {subCount(c.id) > 0 ? <Badge tone="indigo">{subCount(c.id)}</Badge> : '—'}
              </td>
              <td className={`${tdCls} text-right`}>
                <IconBtn onClick={() => openEdit(c)} title="Editar"><Pencil size={15} /></IconBtn>
                <IconBtn danger onClick={() => remove(c)} title="Excluir"><Trash2 size={15} /></IconBtn>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar cliente' : 'Novo cliente'}>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Nome">
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex.: Padaria Central" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="E-mail">
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="contato@empresa.com" />
            </Field>
            <Field label="Telefone">
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="(11) 99999-0000" />
            </Field>
          </div>
          <Field label="Empresa">
            <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Razão social (opcional)" />
          </Field>
          <Field label="Observações">
            <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Opcional" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Btn type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Btn>
            <Btn type="submit" disabled={busy}>{editing ? 'Salvar' : 'Cadastrar'}</Btn>
          </div>
        </form>
      </Modal>
    </>
  )
}
