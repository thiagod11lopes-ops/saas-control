export interface Saas {
  id: string
  name: string
  description: string
  price: number
  active: boolean
  createdAt: number
}

export interface Client {
  id: string
  name: string
  email: string
  phone: string
  company: string
  notes: string
  createdAt: number
}

export interface Seller {
  id: string
  name: string
  email: string
  defaultCommissionPct: number
  active: boolean
  createdAt: number
}

export type SubStatus = 'active' | 'trial' | 'canceled'

export interface Subscription {
  id: string
  clientId: string
  saasId: string
  sellerId: string
  monthlyValue: number
  commissionPct: number
  status: SubStatus
  startDate: string
  canceledAt: string | null
  createdAt: number
}

export type Col = 'saas' | 'clients' | 'sellers' | 'subscriptions'
