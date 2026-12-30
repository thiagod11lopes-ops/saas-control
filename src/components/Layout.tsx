import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  Boxes, CreditCard, HandCoins, Layers, LayoutDashboard, LogOut,
  PanelLeftClose, PanelLeftOpen, Receipt, Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Badge, IconBtn } from './ui'

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/assinaturas', label: 'Assinaturas', icon: CreditCard },
  { to: '/saas', label: 'SaaS', icon: Boxes },
  { to: '/clientes', label: 'Clientes', icon: Users },
  { to: '/vendedores', label: 'Vendedores', icon: HandCoins },
  { to: '/faturamento', label: 'Faturamento', icon: Receipt },
]

const COLLAPSED_KEY = 'saasdash:collapsed'

export default function Layout() {
  const { user, isDemo, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === '1')

  const toggle = () => {
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSED_KEY, c ? '0' : '1')
      return !c
    })
  }

  const labelCls = collapsed ? 'lg:hidden' : 'hidden lg:inline'

  return (
    <div className="min-h-screen bg-zinc-950">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-14 flex-col border-r border-zinc-800/80 bg-zinc-950 transition-[width] duration-200 ${
          collapsed ? 'lg:w-16' : 'lg:w-60'
        }`}
      >
        <div className="flex h-14 items-center gap-2.5 border-b border-zinc-800/80 px-4">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-indigo-500 text-white">
            <Layers size={15} />
          </span>
          <span className={`truncate text-sm font-semibold tracking-tight text-zinc-50 ${labelCls}`}>
            SaaS Control
          </span>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={label}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-800/70 text-zinc-50'
                    : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
                }`
              }
            >
              <Icon size={17} className="shrink-0" />
              <span className={labelCls}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-zinc-800/80 px-2 py-3">
          <div className="flex items-center gap-2.5 px-2.5 py-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-zinc-800 text-xs font-semibold text-zinc-300">
              {(user?.email?.[0] ?? '?').toUpperCase()}
            </span>
            <div className={`min-w-0 flex-1 ${labelCls}`}>
              <p className="truncate text-xs font-medium text-zinc-300">{user?.email}</p>
              {isDemo && <Badge tone="indigo">demo</Badge>}
            </div>
            <IconBtn onClick={logout} title="Sair" className={labelCls}>
              <LogOut size={15} />
            </IconBtn>
          </div>
          <button
            onClick={toggle}
            className="mt-1 hidden w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-zinc-600 transition-colors hover:bg-zinc-900 hover:text-zinc-400 lg:flex"
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
            {!collapsed && <span>Recolher menu</span>}
          </button>
        </div>
      </aside>

      <main className={`ml-14 transition-[margin] duration-200 ${collapsed ? 'lg:ml-16' : 'lg:ml-60'}`}>
        <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
