import { useEffect, useState } from 'react'
import { MessageCircle, X, ArrowUpRight } from 'lucide-react'

type NovaContext = 'landing' | 'auth' | 'onboarding' | 'dashboard'

type NovaCompanionProps = {
  context: NovaContext
  onAction?: () => void
}

const copy: Record<NovaContext, { message: string; action: string; eyebrow: string }> = {
  landing: {
    eyebrow: 'YOUR STARLIGHT GUIDE',
    message: "Hi, I'm Nova! I'll help you explore your interests and career possibilities, one little step at a time.",
    action: 'Start exploring',
  },
  auth: {
    eyebrow: 'A LITTLE HELP?',
    message: 'Signing up? Choose your current class so Starlight can shape the right journey for you. Already have an account? You can log in instead.',
    action: 'Got it',
  },
  onboarding: {
    eyebrow: 'I’M HERE TO HELP',
    message: 'Choose what feels most like you. There are no perfect answers, and you can explore other interests whenever you like.',
    action: 'Let’s continue',
  },
  dashboard: {
    eyebrow: 'NOVA · YOUR CAREER GUIDE',
    message: 'Welcome back, explorer! Have a question about careers, subjects, or your next step? Let’s figure it out together.',
    action: 'Chat with Nova',
  },
}

export function NovaStarIcon({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Nova star"
    >
      <defs>
        <linearGradient id="novaStarFill" x1="18%" y1="5%" x2="82%" y2="95%">
          <stop offset="0%" stopColor="#fff7d9" />
          <stop offset="55%" stopColor="#f5d98d" />
          <stop offset="100%" stopColor="#e8b75d" />
        </linearGradient>
      </defs>
      <path
        d="M50 5 C54 5 57 11 60 22 L66 37 L83 38 C95 39 98 47 89 55 L76 66 L80 82 C83 94 76 98 66 91 L50 81 L34 91 C24 98 17 94 20 82 L24 66 L11 55 C2 47 5 39 17 38 L34 37 L40 22 C43 11 46 5 50 5Z"
        fill="url(#novaStarFill)"
        stroke="#d5a64e"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <ellipse cx="39" cy="53" rx="3.2" ry="4.3" fill="#55445b" />
      <ellipse cx="61" cy="53" rx="3.2" ry="4.3" fill="#55445b" />
      <path d="M43 64 Q50 71 57 64" fill="none" stroke="#8c5960" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="29" cy="62" rx="5" ry="3" fill="#e9a58f" opacity=".68" />
      <ellipse cx="71" cy="62" rx="5" ry="3" fill="#e9a58f" opacity=".68" />
      <path d="M21 29 L25 22 L29 29 L25 36Z" fill="#fff" opacity=".72" />
    </svg>
  )
}

export default function NovaCompanion({ context, onAction }: NovaCompanionProps) {
  const [bubbleOpen, setBubbleOpen] = useState(true)
  const [dismissed, setDismissed] = useState(false)
  const content = copy[context]

  const handleAction = () => {
    if (onAction) onAction()
    setBubbleOpen(false)
    setDismissed(true)
  }

  // On the landing page, collapse Nova's welcome bubble as the visitor scrolls
  // so it never blocks the career spotlight or other page content. The star stays available.
  useEffect(() => {
    if (context !== 'landing') return
    const handleScroll = () => {
      if (window.scrollY > 300) setBubbleOpen(false)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [context])

  const showBubble = bubbleOpen && !dismissed

  return (
    <div className={`nova-companion nova-companion-${context}`} aria-label="Nova, your Starlight guide">
      {showBubble && (
        <section className="nova-speech" role="status" aria-live="polite">
          <div className="nova-speech-top">
            <span><i />{content.eyebrow}</span>
            <button type="button" onClick={() => { setBubbleOpen(false); setDismissed(true) }} aria-label="Dismiss Nova message">
              <X size={14} />
            </button>
          </div>
          <p>{content.message}</p>
          <button type="button" className="nova-speech-action" onClick={handleAction}>
            {content.action}<ArrowUpRight size={14} />
          </button>
        </section>
      )}
      <button
        type="button"
        className={`nova-float-button${showBubble ? ' bubble-visible' : ''}`}
        onClick={() => {
          if (showBubble) setBubbleOpen(false)
          else { setDismissed(false); setBubbleOpen(true) }
        }}
        aria-label={showBubble ? 'Hide Nova message' : 'Show Nova message'}
        aria-expanded={showBubble}
      >
        <span className="nova-aura" />
        <NovaStarIcon size={58} className="nova-character" />
        <span className="nova-float-spark spark-one">✦</span>
        <span className="nova-float-spark spark-two">✧</span>
        <span className="nova-chat-indicator"><MessageCircle size={12} /></span>
      </button>
    </div>
  )
}
