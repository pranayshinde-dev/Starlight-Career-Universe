import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { NovaStarIcon } from './NovaCompanion'

type AuthProps = {
  initialMode: 'login' | 'signup'
  onBack: () => void
  onSwitch: (mode: 'login' | 'signup') => void
  onContinue: (standard: string, isNewUser: boolean) => void
}

export default function Auth({ initialMode, onBack, onSwitch, onContinue }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode)
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState('')
  const [standard, setStandard] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next)
    setNotice('')
    onSwitch(next)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') || '').trim()
    const password = String(form.get('password') || '')
    const confirmPassword = String(form.get('confirmPassword') || '')
    const fullName = String(form.get('name') || '').trim()

    if (mode === 'signup' && password !== confirmPassword) {
      setNotice('Your passwords do not match. Please check and try again.')
      return
    }
    if (mode === 'signup' && !standard) {
      setNotice('Please select your current standard to continue.')
      return
    }

    setIsSubmitting(true)
    setNotice('')
    const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '')

    try {
      const endpoint = mode === 'signup' ? '/auth/register' : '/auth/login'
      const payload = mode === 'signup'
        ? { full_name: fullName, email, password, standard }
        : { email, password }

      const response = await fetch(`${apiBase}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.message || `Request failed (${response.status}). Please try again.`)
      }
      if (!result.token || !result.student) {
        throw new Error('The server response was incomplete. Please contact support.')
      }

      localStorage.setItem('starlight_token', result.token)
      localStorage.setItem('starlight_student', JSON.stringify(result.student))
      const returnedStandard = String(result.student.current_standard || standard || '11th')
      onContinue(returnedStandard, mode === 'signup')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to connect to Starlight. Check that the backend is running.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return <main className="auth-page">
    <button className="auth-back" onClick={onBack}><ArrowLeft size={17}/> Back to home</button>
    <div className="auth-shell">
      <section className="auth-story">
        <a className="auth-brand" href="#home" onClick={(e) => { e.preventDefault(); onBack() }}><span className="auth-nova-mark"><NovaStarIcon size={23}/></span> starlight<span className="brand-dot">.</span></a>
        <div className="auth-story-content">
          <div className="auth-kicker"><span>✦</span> YOUR FUTURE, YOUR ADVENTURE</div>
          <h1>{mode === 'signup' ? <>A new chapter<br/>starts <em>with you.</em></> : <>Good to see<br/>you <em>again.</em></>}</h1>
          <p>{mode === 'signup' ? 'Create your space, discover what makes you unique and start exploring possibilities made for your journey.' : 'Pick up where you left off. Your discoveries, career quests and next steps are waiting.'}</p>
          <div className="auth-promise"><span><GraduationCap size={19}/></span><div><b>Your standard. Your space.</b><small>Class 10th, 11th and 12th journeys stay separate.</small></div></div>
        </div>
        <div className="auth-orbit-art"><div className="auth-orbit-ring"/><div className="auth-orbit-star">✦</div><div className="auth-orbit-planet">✧</div><span className="auth-orbit-dot"/></div>
        <small className="auth-side-note">A little less pressure. A lot more possibility.</small>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand"><NovaStarIcon size={22}/> starlight<span>.</span></div>
          <div className="auth-heading"><div className="auth-mini-kicker">{mode === 'signup' ? 'LET’S GET YOU STARTED' : 'WELCOME BACK'}</div><h2>{mode === 'signup' ? 'Create your account' : 'Log in to Starlight'}</h2><p>{mode === 'signup' ? 'A few details, then your journey begins.' : 'Enter your details to continue your journey.'}</p></div>
          <div className="auth-tabs"><button className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Log in</button><button className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>Sign up</button></div>
          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'signup' && <label className="auth-field"><span>Full name</span><div className="auth-input-wrap"><UserRound size={17}/><input name="name" placeholder="Enter your full name" autoComplete="name" required/></div></label>}
            <label className="auth-field"><span>Email address</span><div className="auth-input-wrap"><Mail size={17}/><input name="email" type="email" placeholder="you@example.com" autoComplete="email" required/></div></label>
            <label className="auth-field"><span>Password</span><div className="auth-input-wrap"><LockKeyhole size={17}/><input name="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={8} required/><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
            {mode === 'signup' && <>
              <label className="auth-field"><span>Confirm password</span><div className="auth-input-wrap"><LockKeyhole size={17}/><input name="confirmPassword" type={showPassword ? 'text' : 'password'} placeholder="Re-enter your password" autoComplete="new-password" minLength={8} required/></div></label>
              <fieldset className="standard-picker"><legend>Which standard are you currently studying in?</legend><div className="standard-options">
                {['10th', '11th', '12th'].map((item) => <button type="button" key={item} className={standard === item ? 'selected' : ''} onClick={() => { setStandard(item); setNotice('') }}><b>{item}</b><small>Class</small></button>)}
              </div><small className="standard-hint">This sets up the right learning space for you. Your class data and progress will remain separate.</small></fieldset>
            </>}
            {mode === 'login' && <div className="auth-forgot"><button type="button" onClick={() => setNotice('Password reset will be available after backend authentication is connected.')}>Forgot password?</button></div>}
            {notice && <div className="auth-notice" role="status">{notice}</div>}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Log in'} <ArrowRight size={17}/></button>
          </form>
          <p className="auth-switch">{mode === 'signup' ? 'Already have an account?' : 'New to Starlight?'} <button onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}>{mode === 'signup' ? 'Log in' : 'Create an account'}</button></p>
          <p className="auth-privacy">By continuing, you agree to use Starlight as a personal space for your career exploration.</p>
        </div>
      </section>
    </div>
  </main>
}
