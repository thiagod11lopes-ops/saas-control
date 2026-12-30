import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import { Spinner } from './components/ui'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import SaasPage from './pages/SaasPage'
import ClientsPage from './pages/ClientsPage'
import SellersPage from './pages/SellersPage'
import SubscriptionsPage from './pages/SubscriptionsPage'
import BillingPage from './pages/BillingPage'

export default function App() {
  const { user, loading } = useAuth()

  if (loading) return <Spinner />
  if (!user) return <Login />

  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="assinaturas" element={<SubscriptionsPage />} />
          <Route path="saas" element={<SaasPage />} />
          <Route path="clientes" element={<ClientsPage />} />
          <Route path="vendedores" element={<SellersPage />} />
          <Route path="faturamento" element={<BillingPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
