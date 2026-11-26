import { useEffect, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, Brain, Compass,
  Menu, Mountain, Sparkles, Target, Trophy, X, Palette, Code2, HeartPulse, Briefcase, Microscope, Mic
} from 'lucide-react'
import Dashboard from './Dashboard'
import Auth from './Auth'
import Onboarding from './Onboarding'
import NovaCompanion, { NovaStarIcon } from './NovaCompanion'

function App() {
  useEffect(() => {
    const revealTargets = document.querySelectorAll<HTMLElement>(
      '.landing .landing-promise, .landing .intro-section, .landing .how-section, .landing .career-section, .landing .audience-section, .landing .final-cta'
    )

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealTargets.forEach((element) => element.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.14, rootMargin: '0px 0px -35px 0px' })

    revealTargets.forEach((element) => {
      element.classList.add('reveal-on-scroll')
      observer.observe(element)
    })

    return () => observer.disconnect()
  }, [])

  const [showDashboard, setShowDashboard] = useState(false)
  const [previewStandard, setPreviewStandard] = useState('11th')
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'signup' | null>(null)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [spotlightIndex, setSpotlightIndex] = useState(0)
  const careerWorlds = [
    { name: 'Creative Arts', detail: 'Design, media, animation and visual storytelling.', icon: Palette, className: 'world-design' },
    { name: 'Technology', detail: 'Software, digital products and future-focused ideas.', icon: Code2, className: 'world-tech' },
    { name: 'Science', detail: 'Research, discovery and understanding how things work.', icon: Microscope, className: 'world-science' },
    { name: 'Healthcare', detail: 'People-first careers that support health and wellbeing.', icon: HeartPulse, className: 'world-health' },
    { name: 'Business', detail: 'Build ideas, solve problems and create opportunities.', icon: Briefcase, className: 'world-business' },
    { name: 'Media', detail: 'Tell stories, share ideas and connect with people through communication.', icon: Mic, className: 'world-media' },
  ]
  const selectedWorld = careerWorlds[spotlightIndex]

  if (authMode) return <><Auth initialMode={authMode} onBack={() => setAuthMode(null)} onSwitch={setAuthMode} onContinue={(standard, isNewUser) => { setPreviewStandard(standard); setAuthMode(null); if (isNewUser) setShowOnboarding(true); else setShowDashboard(true) }} /><NovaCompanion context="auth" /></>
  if (showOnboarding) return <><Onboarding standard={previewStandard} onBack={() => { setShowOnboarding(false); setAuthMode('signup') }} onComplete={() => { setShowOnboarding(false); setShowDashboard(true) }} /><NovaCompanion context="onboarding" /></>
  if (showDashboard) return <><Dashboard initialStandard={previewStandard} /><button className="back-home" onClick={() => setShowDashboard(false)}>← Back to Starlight home</button></>

  const enter = () => setAuthMode('signup')
  return <div className="landing">
    <header className="landing-nav">
      <a className="landing-brand" href="#home"><span className="landing-nova-mark"><NovaStarIcon size={26}/></span> starlight<span className="brand-dot">.</span></a>
      <nav className={mobileMenu ? 'landing-links show' : 'landing-links'}>
        <a href="#how">How it works</a><a href="#explore">Explore careers</a><a href="#why">Why Starlight</a>
      </nav>
      <div className="landing-actions"><button className="login-link" onClick={() => setAuthMode('login')}>Log in</button><button className="nav-cta" onClick={enter}>Start exploring <ArrowUpRight size={15}/></button></div>
      <button className="landing-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu?<X/>:<Menu/>}</button>
    </header>

    <main id="home">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-star">✦</span> YOUR FUTURE, YOUR ADVENTURE</div>
          <h1>Find a future<br/>that feels like <em>you.</em></h1>
          <p className="hero-lead">You don't need to have it all figured out. Start with what you enjoy, explore where it could take you, and build your next step with Starlight.</p>
          <div className="hero-highlights"><span><i>✦</i> Find your interests</span><span><i>✦</i> Explore real careers</span><span><i>✦</i> Plan your next step</span></div>
          <div className="hero-buttons"><button className="primary-cta" onClick={enter}>Begin your journey <ArrowRight size={17}/></button><a className="text-cta" href="#how"><span className="play-icon">▶</span> See how it works</a></div>
          <div className="hero-proof"><div className="avatar-stack"><span>✦</span><span>☺</span><span>✧</span></div><p><b>Made for curious minds</b><br/>For students in classes 10th, 11th & 12th</p></div>
        </div>
        <div className="hero-art">
          <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
          <div className="hero-star star-a">✦</div><div className="hero-star star-b">✧</div><div className="hero-star star-c">✦</div>
          <div className="hero-orbit-runner runner-one" aria-hidden="true"><span>✦</span></div>
          <div className="hero-orbit-runner runner-two" aria-hidden="true"><span>✧</span></div>
          <div className="hero-shooting-star" aria-hidden="true" />
          <div className="hero-planet"><div className="planet-ring"/><div className="planet-glow"/><div className="planet-face"><NovaStarIcon size={92} className="hero-nova-star"/><span>YOUR NEXT CHAPTER</span></div></div>
          <div className="floating-card card-career"><span className="float-icon purple"><Compass size={18}/></span><div><b>Find your direction</b><small>One discovery at a time</small></div></div>
          <div className="floating-card card-quest"><span className="float-icon yellow"><Trophy size={18}/></span><div><b>Career quests</b><small>Learn by doing</small></div><span className="xp-chip">+50 XP</span></div>
          <div className="floating-card card-strength"><span className="float-icon green"><Brain size={18}/></span><div><b>Your strengths</b><small>Uncover what you love</small></div></div>
          <div className="hero-orbit-tag orbit-tag-one">CREATIVITY</div><div className="hero-orbit-tag orbit-tag-two">TECHNOLOGY</div><div className="hero-orbit-tag orbit-tag-three">PEOPLE & IDEAS</div>
          <div className="hero-art-caption"><span>✧</span> Many paths. One unique you.</div>
        </div>
        <div className="hero-bottom-note"><span>SCROLL TO EXPLORE</span><div/></div>
      </section>

      <section className="landing-promise" aria-label="What you can do with Starlight">
        <div><span className="promise-icon">✦</span><p><b>Start with you</b><small>Your interests come first</small></p></div>
        <div><span className="promise-icon promise-lilac">⌕</span><p><b>Explore possibilities</b><small>See what each career is really like</small></p></div>
        <div><span className="promise-icon promise-peach">↗</span><p><b>Make a plan</b><small>Know what to do next</small></p></div>
      </section>

      <section className="intro-section" id="why">
        <div className="section-kicker">A LITTLE LESS PRESSURE. A LOT MORE POSSIBILITY.</div>
        <h2>Choosing a career shouldn't<br/>feel like guessing your <em>whole future.</em></h2>
        <p>There are so many paths out there. Starlight helps you explore them at your own pace — starting with what interests you.</p>
        <div className="value-grid">
          <article><span className="value-icon lilac"><Brain/></span><h3>Know yourself</h3><p>Discover your interests, natural strengths and the things that make you curious.</p></article>
          <article><span className="value-icon peach"><Compass/></span><h3>Explore the real world</h3><p>See what people actually do at work — beyond job titles and textbook definitions.</p></article>
          <article><span className="value-icon mint"><Mountain/></span><h3>Find your next step</h3><p>Build a flexible roadmap with skills, experiences and ideas to try next.</p></article>
        </div>
      </section>

      <section className="how-section" id="how">
        <div className="how-heading"><div><div className="section-kicker">YOUR JOURNEY, MADE FOR YOU</div><h2>Big dreams. <em>Small steps.</em></h2></div><p>No boring one-size-fits-all tests. Just an engaging journey that helps you learn about yourself and the world of work.</p></div>
        <div className="steps">
          <article><span className="step-number">01</span><div className="step-icon"><Target/></div><h3>Discover your spark</h3><p>Answer fun, thoughtful questions about your interests, preferences and problem-solving style.</p><span className="step-tag">INTERACTIVE DISCOVERY</span></article>
          <article><span className="step-number">02</span><div className="step-icon"><Sparkles/></div><h3>Meet your possibilities</h3><p>Explore career matches and understand the skills, tasks and real-life challenges behind them.</p><span className="step-tag">CAREER EXPLORATION</span></article>
          <article><span className="step-number">03</span><div className="step-icon"><MapIcon/></div><h3>Build your roadmap</h3><p>Get a personalised path with practical activities, learning resources and next steps.</p><span className="step-tag">YOUR PERSONAL PLAN</span></article>
        </div>
      </section>

      <section className="career-section" id="explore">
        <div className="career-copy"><div className="section-kicker">GO BEYOND THE JOB TITLE</div><h2>What does your<br/><em>dream job</em> really look like?</h2><p>Whether you're drawn to design, technology, science or helping people, look beyond the title. Explore the skills, everyday work and possibilities behind careers that interest you.</p><button className="dark-cta" onClick={enter}>Explore your career worlds <ArrowRight size={16}/></button></div>
        <div className="career-universe-card career-journey-visual">
          <div className="journey-visual-heading">
            <div><span className="universe-eyebrow">A UNIVERSE OF POSSIBILITIES</span><b>One curiosity can open many doors.</b></div>
            <span className="journey-visual-count"><Sparkles size={13}/> 06 WORLDS</span>
          </div>
          <div className="career-discovery-art">
            <img src="/assets/starlight-career-universe.png" alt="Nova the Starlight star guide surrounded by a globe, compass, books, laptop, telescope and creative career symbols" loading="lazy" />
            <div className="career-art-badge"><span className="career-art-pulse"/> YOUR NEXT DISCOVERY</div>
            <div className="career-art-note"><NovaStarIcon size={20}/><span>Follow what makes you curious.</span></div>
          </div>
          <div className="career-world-chooser" aria-label="Choose a career world to preview">
            {careerWorlds.map((world, index) => {
              const WorldIcon = world.icon
              return <button key={world.name} type="button" className={`career-world-chip ${world.className}${spotlightIndex === index ? ' active' : ''}`} onClick={() => setSpotlightIndex(index)} aria-pressed={spotlightIndex === index}>
                <WorldIcon size={15}/><span>{world.name}</span>
              </button>
            })}
          </div>
          <div className="universe-selected-world">
            <div className="selected-world-copy"><small>WORLD TO EXPLORE</small><b>{selectedWorld.name}</b><p>{selectedWorld.detail}</p></div>
            <button className="selected-world-arrow" type="button" aria-label={`Explore ${selectedWorld.name}`} onClick={enter}><ArrowUpRight size={21}/></button>
          </div>
          <div className="universe-footnote"><span>✦</span> Choose a world to preview what you could explore</div>
        </div>
      </section>

      <section className="audience-section"><div className="audience-copy"><div className="section-kicker">WHEREVER YOU ARE RIGHT NOW</div><h2>There's a place<br/>for you to <em>start.</em></h2><p>Whether you're choosing subjects, exploring streams or thinking about what comes after school, Starlight grows with your journey.</p></div><div className="class-cards"><button onClick={enter}><span>10</span><div><b>Class 10th</b><small>Explore interests & discover possibilities</small></div><ArrowUpRight/></button><button onClick={enter}><span>11</span><div><b>Class 11th</b><small>Connect your stream with career worlds</small></div><ArrowUpRight/></button><button onClick={enter}><span>12</span><div><b>Class 12th</b><small>Turn your direction into next steps</small></div><ArrowUpRight/></button></div></section>

      <section className="final-cta"><div className="cta-spark">✦</div><div className="section-kicker">YOUR NEXT CHAPTER STARTS HERE</div><h2>Ready to find out<br/>what you're <em>capable of?</em></h2><p>You don't need all the answers today. Just bring your curiosity.</p><button className="primary-cta" onClick={enter}>Start your Starlight journey <ArrowRight size={17}/></button><div className="cta-decoration deco-one">✧</div><div className="cta-decoration deco-two">✦</div></section>
    </main>
    <footer className="landing-footer"><a className="landing-brand" href="#home"><span className="landing-nova-mark"><NovaStarIcon size={22}/></span> starlight<span className="brand-dot">.</span></a><p>Helping curious minds find their own way.</p><small>© 2026 Starlight · Explore at your own pace.</small></footer>
    <NovaCompanion context="landing" onAction={enter} />
  </div>
}

function MapIcon(){ return <Mountain/> }
export default App
