import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from '../shop/router'
import { Frame } from '../shop/ui'
import '../shop/shop.css'

const Desk = lazy(() => import('./Desk'))

// Public sample credentials for the static demo. They cannot protect private data.
const demoStaff = { username: 'staff', password: 'TwinCityDemo!' }
const sessionKey = 'tcf.staff.demo.v1'

function hasSession() {
  try {
    return sessionStorage.getItem(sessionKey) === 'signed-in'
  } catch {
    return false
  }
}

export default function StaffEntry({ url }: { url: URL }) {
  const [signedIn, setSignedIn] = useState(hasSession)
  const [error, setError] = useState('')
  const [returnFocus, setReturnFocus] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (!signedIn && returnFocus) heading.current?.focus({ preventScroll: true })
  }, [signedIn, returnFocus])

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const username = String(fields.get('username') ?? '').trim()
    const password = fields.get('password')
    if (username !== demoStaff.username || password !== demoStaff.password) {
      setError('The username or password is incorrect.')
      event.currentTarget.querySelector<HTMLInputElement>('input[name="password"]')?.focus()
      return
    }
    try {
      sessionStorage.setItem(sessionKey, 'signed-in')
    } catch {
      // The session can continue in memory when browser storage is restricted.
    }
    setError('')
    setSignedIn(true)
  }

  function signOut() {
    try {
      sessionStorage.removeItem(sessionKey)
    } catch {
      // Keep the signed-out state in memory even when storage is unavailable.
    }
    setReturnFocus(true)
    setSignedIn(false)
  }

  if (signedIn) {
    return (
      <Suspense
        fallback={
          <p className="loading-inline" role="status">
            Opening staff workspace…
          </p>
        }
      >
        <Desk url={url} onSignOut={signOut} />
      </Suspense>
    )
  }

  return (
    <Frame staff>
      <div className="page staff-login">
        <div className="staff-login-photo">
          <img src="/images/workspace.webp" alt="" />
        </div>
        <section className="staff-login-panel" aria-labelledby="staff-login-title">
          <small>Twin City Furniture · Demo</small>
          <h1 id="staff-login-title" tabIndex={-1} ref={heading}>
            Staff sign-in
          </h1>
          <p>Sign in to manage the sample catalogue, enquiries and quotations.</p>
          <form onSubmit={signIn}>
            <label className="field">
              Username
              <input
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                onChange={() => setError('')}
                aria-describedby={error ? 'staff-login-error' : undefined}
              />
            </label>
            <label className="field">
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                onChange={() => setError('')}
                aria-describedby={error ? 'staff-login-error' : undefined}
              />
            </label>
            {error && (
              <p id="staff-login-error" className="error" role="alert">
                {error}
              </p>
            )}
            <button className="button">
              Sign in <ArrowRight size={18} />
            </button>
          </form>
          <aside className="staff-login-note">
            <p>
              Demo username <code>{demoStaff.username}</code> · Password <code>{demoStaff.password}</code>
            </p>
            <p className="fine">Use sample records only. These credentials are public.</p>
          </aside>
          <Link className="back-link" href="/">
            Back to showroom <ArrowUpRight size={16} />
          </Link>
        </section>
      </div>
    </Frame>
  )
}
