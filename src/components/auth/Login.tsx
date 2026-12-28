import { useState, type FormEvent } from 'react'
import { MoonStar, ShieldCheck, UserRound, KeyRound, ArrowUpRight } from 'lucide-react'
import { AppButton } from '../common/AppButton'
import { Field } from '../common/Field'

export function Login({ onLogin }: { onLogin: (username: string, password: string) => boolean }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!onLogin(username, password)) setError('Username or password is incorrect.')
  }

  return (
    <main className="login-page">
      <div className="login-pattern" />
      <section className="login-brand">
        <img src={`${import.meta.env.BASE_URL}HeroBg.png`} alt="" aria-hidden="true" className="hero-bg" />
        <div className="brand-mark large"><img src={`${import.meta.env.BASE_URL}MR_Logo_2.png`} alt="logo" /></div>
        <div className="eyebrow light">Merkez Darul Qur'an administration</div>
        <h1>A trusted home for every record.</h1>
        <p>Manage students, teachers, fees and mosque property from one private, offline workspace.</p>
        <div className="privacy-note"><ShieldCheck size={20} /><span><strong>Private by design</strong>Your records stay securely on this computer.</span></div>
      </section>
      <section className="login-panel">
        <div className="login-card">
          <div className="mobile-brand"><div className="brand-mark"><MoonStar size={22} /></div>Merkez Darul Qur'an</div>
          <div className="eyebrow">Welcome back</div>
          <h2>Sign in to continue</h2>
          <p className="muted">Use your administrator account to open the registry.</p>
          <form onSubmit={submit}>
            <Field label="Username"><div className="input-with-icon"><UserRound size={17} /><input value={username} onChange={(e) => { setUsername(e.target.value); setError('') }} placeholder="Enter username" autoFocus autoComplete="username" /></div></Field>
            <Field label="Password"><div className="input-with-icon"><KeyRound size={17} /><input type="password" autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setError('') }} placeholder="Enter password" /></div></Field>
            {error && <div className="form-error">{error}</div>}
            <AppButton type="submit" className="login-button">Sign in securely <ArrowUpRight size={18} /></AppButton>
          </form>
          <p className="local-copy"><ShieldCheck size={15} /> Offline database · No cloud connection</p>
        </div>
      </section>
    </main>
  )
}
