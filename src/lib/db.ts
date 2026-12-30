import { useEffect, useState } from 'react'
import {
  addDoc, collection, deleteDoc, doc, onSnapshot,
  orderBy, query, updateDoc,
} from 'firebase/firestore'
import { db, isDemo } from './firebase'
import type { Client, Col, Saas, Seller, Subscription } from '../types'

export interface Store {
  subscribe<T>(col: Col, cb: (rows: T[]) => void): () => void
  create(col: Col, data: Record<string, unknown>): Promise<string>
  update(col: Col, id: string, data: Record<string, unknown>): Promise<void>
  remove(col: Col, id: string): Promise<void>
}

class FirestoreStore implements Store {
  subscribe<T>(col: Col, cb: (rows: T[]) => void) {
    const q = query(collection(db!, col), orderBy('createdAt', 'desc'))
    return onSnapshot(q, (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }) as T)))
  }
  async create(col: Col, data: Record<string, unknown>) {
    return (await addDoc(collection(db!, col), { ...data, createdAt: Date.now() })).id
  }
  update(col: Col, id: string, data: Record<string, unknown>) {
    return updateDoc(doc(db!, col, id), data)
  }
  remove(col: Col, id: string) {
    return deleteDoc(doc(db!, col, id))
  }
}

const LS_KEY = 'saasdash:v1'
type Data = Record<Col, { id: string; createdAt: number; [k: string]: unknown }[]>
const listeners = new Set<() => void>()

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

function seedData(): Data {
  const t = Date.now()
  const saas: Saas[] = [
    { id: uid(), createdAt: t - 40, name: 'CRM Vendas', description: 'CRM para funil de vendas', price: 149.9, active: true },
    { id: uid(), createdAt: t - 39, name: 'Agenda Pro', description: 'Agendamento online para clínicas', price: 79.9, active: true },
  ]
  const clients: Client[] = [
    { id: uid(), createdAt: t - 38, name: 'Padaria Central', email: 'contato@padariacentral.com', phone: '(11) 99999-0001', company: 'Padaria Central LTDA', notes: '' },
    { id: uid(), createdAt: t - 37, name: 'Clínica Sorriso', email: 'adm@clinicasorriso.com', phone: '(11) 99999-0002', company: 'Clínica Sorriso', notes: '' },
    { id: uid(), createdAt: t - 36, name: 'Auto Peças Lima', email: 'compras@autopecaslima.com', phone: '(11) 99999-0003', company: 'Auto Peças Lima ME', notes: '' },
  ]
  const sellers: Seller[] = [
    { id: uid(), createdAt: t - 35, name: 'Ana Souza', email: 'ana@vendas.com', defaultCommissionPct: 20, active: true },
    { id: uid(), createdAt: t - 34, name: 'Bruno Lima', email: 'bruno@vendas.com', defaultCommissionPct: 15, active: true },
  ]
  const subscriptions: Subscription[] = [
    { id: uid(), createdAt: t - 33, clientId: clients[0].id, saasId: saas[0].id, sellerId: sellers[0].id, monthlyValue: 149.9, commissionPct: 20, status: 'active', startDate: '2025-10-05', canceledAt: null },
    { id: uid(), createdAt: t - 32, clientId: clients[1].id, saasId: saas[0].id, sellerId: sellers[0].id, monthlyValue: 149.9, commissionPct: 25, status: 'active', startDate: '2025-11-12', canceledAt: null },
    { id: uid(), createdAt: t - 31, clientId: clients[2].id, saasId: saas[1].id, sellerId: sellers[1].id, monthlyValue: 79.9, commissionPct: 15, status: 'trial', startDate: '2025-12-20', canceledAt: null },
    { id: uid(), createdAt: t - 30, clientId: clients[2].id, saasId: saas[0].id, sellerId: sellers[1].id, monthlyValue: 149.9, commissionPct: 15, status: 'canceled', startDate: '2025-09-01', canceledAt: '2025-11-15' },
  ]
  return { saas, clients, sellers, subscriptions } as unknown as Data
}

let cache: Data | null = null
function data(): Data {
  if (!cache) {
    try {
      const raw = localStorage.getItem(LS_KEY)
      if (raw) cache = JSON.parse(raw) as Data
    } catch { /* corrupted -> reseed */ }
    if (!cache) {
      cache = seedData()
      localStorage.setItem(LS_KEY, JSON.stringify(cache))
    }
  }
  return cache
}
function save() {
  localStorage.setItem(LS_KEY, JSON.stringify(cache))
  listeners.forEach((f) => f())
}

class LocalStore implements Store {
  subscribe<T>(col: Col, cb: (rows: T[]) => void) {
    const emit = () =>
      cb([...(data()[col] ?? [])].sort((a, b) => b.createdAt - a.createdAt) as T[])
    emit()
    listeners.add(emit)
    return () => { listeners.delete(emit) }
  }
  async create(col: Col, d: Record<string, unknown>) {
    const row = { id: uid(), createdAt: Date.now(), ...d }
    data()[col].unshift(row)
    save()
    return row.id
  }
  async update(col: Col, id: string, d: Record<string, unknown>) {
    const rows = data()[col]
    const i = rows.findIndex((r) => r.id === id)
    if (i >= 0) rows[i] = { ...rows[i], ...d }
    save()
  }
  async remove(col: Col, id: string) {
    data()[col] = data()[col].filter((r) => r.id !== id)
    save()
  }
}

export const store: Store = isDemo ? new LocalStore() : new FirestoreStore()

export function useCollection<T extends { id: string }>(col: Col) {
  const [rows, setRows] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    setLoading(true)
    return store.subscribe<T>(col, (r) => {
      setRows(r)
      setLoading(false)
    })
  }, [col])
  return { rows, loading }
}

export function useData() {
  const saas = useCollection<Saas>('saas')
  const clients = useCollection<Client>('clients')
  const sellers = useCollection<Seller>('sellers')
  const subs = useCollection<Subscription>('subscriptions')
  return {
    saas: saas.rows,
    clients: clients.rows,
    sellers: sellers.rows,
    subs: subs.rows,
    loading: saas.loading || clients.loading || sellers.loading || subs.loading,
  }
}
