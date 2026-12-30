import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  createUserWithEmailAndPassword, onAuthStateChanged,
  signInWithEmailAndPassword, signOut,
} from 'firebase/auth'
import { auth, isDemo } from '../lib/firebase'

const DEMO_KEY = 'saasdash:demo-auth'

interface AuthValue {
  user: { email: string } | null
  loading: boolean
  isDemo: boolean
  login(email: string, pass: string): Promise<void>
  register(email: string, pass: string): Promise<void>
  loginDemo(): void
  logout(): Promise<void>
}

const Ctx = createContext<AuthValue>(null!)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ email: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isDemo) {
      setUser(localStorage.getItem(DEMO_KEY) ? { email: 'demo@local' } : null)
      setLoading(false)
      return
    }
    return onAuthStateChanged(auth!, (u) => {
      setUser(u ? { email: u.email ?? '' } : null)
      setLoading(false)
    })
  }, [])

  const value: AuthValue = {
    user, loading, isDemo,
    async login(email, pass) { await signInWithEmailAndPassword(auth!, email, pass) },
    async register(email, pass) { await createUserWithEmailAndPassword(auth!, email, pass) },
    loginDemo() { localStorage.setItem(DEMO_KEY, '1'); setUser({ email: 'demo@local' }) },
    async logout() {
      if (isDemo) { localStorage.removeItem(DEMO_KEY); setUser(null); return }
      await signOut(auth!)
    },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
