import { useState } from 'react'

const VISIO_URL = import.meta.env.VITE_VISIO_URL ?? 'https://api.visio.dev.br'

export function VisioLoginPanel() {
  const [user, setUser] = useState('')
  const [pwd, setPwd] = useState('')
  const [status, setStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    setErrorMsg('')

    try {
      const res = await fetch(`${VISIO_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user, pwd }),
      })

      if (!res.ok) throw new Error(`Login failed: ${res.status}`)

      const data = await res.json()
      const token = data.token ?? data.tokenVisio ?? data.access_token
      if (!token) throw new Error('No token in response')

      localStorage.clear()
      localStorage.setItem('tokenVisio', token)
      setStatus('success')
    } catch (err) {
      setStatus('error')
      setErrorMsg(err instanceof Error ? err.message : 'Unknown error')
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '6px 10px',
    border: '1px solid #555',
    borderRadius: 4,
    background: '#1a1a2e',
    color: '#e0e0e0',
    fontSize: 13,
    boxSizing: 'border-box',
  }

  return (
    <div style={{ padding: 12, maxWidth: 320 }}>
      <p style={{ margin: '0 0 8px', fontSize: 12, color: '#999' }}>
        Login na Visio ({VISIO_URL})
      </p>
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
      >
        <input
          type="text"
          placeholder="Usuário"
          value={user}
          onChange={(e) => setUser(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="Senha"
          value={pwd}
          onChange={(e) => setPwd(e.target.value)}
          required
          style={inputStyle}
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          style={{
            padding: '8px 16px',
            background: status === 'success' ? '#22c55e' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            cursor: status === 'loading' ? 'wait' : 'pointer',
            fontWeight: 500,
            fontSize: 13,
          }}
        >
          {status === 'loading'
            ? 'Entrando...'
            : status === 'success'
              ? 'Logado!'
              : 'Login'}
        </button>
      </form>
      {status === 'error' && (
        <p style={{ margin: '8px 0 0', fontSize: 12, color: '#ef4444' }}>
          {errorMsg}
        </p>
      )}
      {status === 'success' && (
        <p style={{ margin: '8px 0 0', fontSize: 12, color: '#22c55e' }}>
          tokenVisio salvo no localStorage
        </p>
      )}
    </div>
  )
}
