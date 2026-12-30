import { useState, type FormEvent } from 'react'
import { Layers } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Btn, Field, Input } from '../components/ui'

const ERRORS: Record<string, string> = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/too-many-requests': 'Muitas tentativas. Tente novamente em instantes.',
}

export default function Login() {
  const { isDemo, login, register, loginDemo } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'login') await login(email, pass)
      else await register(email, pass)
    } catch (err) {
      const code = (err as { code?: string }).code ?? ''
      setError(ERRORS[code] ?? 'Não foi possível autenticar. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-zinc-950 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-500 text-white">
            <Layers size={22} />
          </span>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-50">SaaS Control</h1>
          <p className="text-sm text-zinc-500">Gestão de assinaturas, vendedores e faturamento</p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          {isDemo ? (
            <div className="space-y-4 text-center">
              <p className="text-sm text-zinc-400">
                Firebase não configurado — os dados ficam salvos no navegador.
              </p>
              <Btn className="w-full" onClick={loginDemo}>
                Entrar em modo demo
              </Btn>
              <p className="text-xs text-zinc-600">
                Para usar o Firebase, preencha o arquivo <code className="text-zinc-400">.env.local</code>.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <Field label="E-mail">
                <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@empresa.com" />
              </Field>
              <Field label="Senha">
                <Input type="password" required minLength={6} value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••••" />
              </Field>
              {error && <p className="text-sm text-rose-400">{error}</p>}
              <Btn type="submit" disabled={busy} className="w-full">
                {mode === 'login' ? 'Entrar' : 'Criar conta'}
              </Btn>
              <button
                type="button"
                onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
                className="w-full text-center text-xs text-zinc-500 transition-colors hover:text-zinc-300"
              >
                {mode === 'login' ? 'Não tem conta? Criar uma' : 'Já tem conta? Entrar'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
