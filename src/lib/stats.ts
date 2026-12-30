import type { Saas, Seller, Subscription } from '../types'

export interface SaasMetric { saas: Saas; count: number; mrr: number; commission: number; net: number }
export interface SellerMetric { seller: Seller; count: number; gross: number; commission: number }

export function metrics(saasList: Saas[], subs: Subscription[], sellers: Seller[]) {
  const active = subs.filter((s) => s.status === 'active')
  const trial = subs.filter((s) => s.status === 'trial')
  const mrr = active.reduce((a, s) => a + s.monthlyValue, 0)
  const commissions = active.reduce((a, s) => a + (s.monthlyValue * s.commissionPct) / 100, 0)

  const perSaas: SaasMetric[] = saasList
    .map((sa) => {
      const list = active.filter((x) => x.saasId === sa.id)
      const m = list.reduce((a, x) => a + x.monthlyValue, 0)
      const c = list.reduce((a, x) => a + (x.monthlyValue * x.commissionPct) / 100, 0)
      return { saas: sa, count: list.length, mrr: m, commission: c, net: m - c }
    })
    .sort((a, b) => b.mrr - a.mrr)

  const perSeller: SellerMetric[] = sellers
    .map((v) => {
      const list = active.filter((x) => x.sellerId === v.id)
      return {
        seller: v,
        count: list.length,
        gross: list.reduce((a, x) => a + x.monthlyValue, 0),
        commission: list.reduce((a, x) => a + (x.monthlyValue * x.commissionPct) / 100, 0),
      }
    })
    .sort((a, b) => b.commission - a.commission)

  const noSeller = active.filter((x) => !x.sellerId)
  const noSellerCommission = noSeller.reduce(
    (a, x) => a + (x.monthlyValue * x.commissionPct) / 100, 0)

  return {
    active, trial, mrr, commissions, net: mrr - commissions,
    perSaas, perSeller, noSeller, noSellerCommission,
  }
}
