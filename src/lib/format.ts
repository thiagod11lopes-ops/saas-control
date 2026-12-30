export const brl = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const pct = (n: number) =>
  `${n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`

export const fmtDate = (iso?: string | null) =>
  iso ? new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR') : '—'

export const today = () => new Date().toISOString().slice(0, 10)
