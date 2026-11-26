import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, Compass, GraduationCap, Sparkles, Target } from 'lucide-react'
import { NovaStarIcon } from './NovaCompanion'

type Props = { standard: string; onBack: () => void; onComplete: () => void }

export default function Onboarding({ standard, onBack, onComplete }: Props) {
  const [step, setStep] = useState(0)
  const [style, setStyle] = useState('Hands-on projects')
  const [goal, setGoal] = useState('Discover careers that suit me')
  const [stream, setStream] = useState('')
  const [subjects, setSubjects] = useState<string[]>([])
  const steps = useMemo(() => ['How you like to learn', 'Your academic context', 'Your next step'], [])
  const subjectOptions = ['Mathematics', 'Science', 'Languages', 'Social studies', 'Art & design', 'Computers']
  const toggleSubject = (item: string) => setSubjects((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item])

  const finish = () => {
    localStorage.setItem('starlight_profile_preferences', JSON.stringify({
      standard, learningStyle: style, stream: stream || null, favoriteSubjects: subjects, goal, savedAt: new Date().toISOString()
    }))
    onComplete()
  }

  return <main className="onboarding-page">
    <header className="onboarding-top"><button className="onboarding-brand" onClick={onBack}><span className="onboarding-nova-mark"><NovaStarIcon size={22}/></span> starlight<span>.</span></button><div className="onboarding-standard"><GraduationCap size={15}/> Class {standard}</div></header>
    <section className="onboarding-shell">
      <aside className="onboarding-aside"><div className="onboarding-aside-art"><div className="onboard-orbit orbit-a"/><div className="onboard-orbit orbit-b"/><span>✦</span><i>✧</i></div><div className="onboarding-aside-copy"><small>LET'S MAKE THIS YOUR SPACE</small><h1>A journey that<br/>starts with <em>you.</em></h1><p>A couple of profile choices help us shape your learning space. Your career discovery journey comes next, and you can update these details anytime.</p></div><div className="onboarding-aside-foot">✧ No pressure. No perfect answers. Just you.</div></aside>
      <section className="onboarding-main">
        <div className="onboarding-progress"><div className="onboarding-progress-label"><span>SETTING UP YOUR STUDENT PROFILE</span><b>STEP {step + 1} OF 3</b></div><div className="onboarding-progress-track"><i style={{ width: `${((step + 1) / 3) * 100}%` }}/></div><div className="onboarding-step-names">{steps.map((name, index) => <span className={index <= step ? 'current' : ''} key={name}>{name}</span>)}</div></div>
        {step === 0 && <div className="onboarding-content"><div className="onboarding-icon"><BookOpen size={21}/></div><div className="onboarding-kicker">EVERYONE LEARNS DIFFERENTLY</div><h2>How do you enjoy learning?</h2><p>Pick the approach that sounds most comfortable and motivating to you.</p><div className="learning-options">{[{title:'Hands-on projects',desc:'Build, make and experiment',symbol:'✳'},{title:'Reading & research',desc:'Explore ideas and find answers',symbol:'⌕'},{title:'Videos & demonstrations',desc:'Watch, observe and understand',symbol:'▷'},{title:'Group discussions',desc:'Share ideas and learn together',symbol:'◎'}].map((item) => <button type="button" key={item.title} onClick={() => setStyle(item.title)} className={style === item.title ? 'learning-option selected' : 'learning-option'}><span>{item.symbol}</span><div><b>{item.title}</b><small>{item.desc}</small></div>{style === item.title && <Check size={16}/>}</button>)}</div></div>}
        {step === 1 && <div className="onboarding-content"><div className="onboarding-icon"><Compass size={21}/></div><div className="onboarding-kicker">YOUR SCHOOL CONTEXT</div><h2>{standard === '10th' ? 'Which subjects catch your attention?' : 'What stream are you studying?'}</h2><p>{standard === '10th' ? 'Choose any subjects you enjoy. You do not need to decide your stream yet.' : 'This helps Starlight keep study and course suggestions relevant to your current subjects.'}</p>{standard === '10th' ? <div className="interest-grid">{subjectOptions.map((subject) => <button type="button" key={subject} onClick={() => toggleSubject(subject)} className={subjects.includes(subject) ? 'interest-option selected' : 'interest-option'}><span>{subject === 'Mathematics' ? '∑' : subject === 'Science' ? '⚗' : subject === 'Languages' ? '文' : subject === 'Social studies' ? '◎' : subject === 'Art & design' ? '✳' : '⌘'}</span><b>{subject}</b>{subjects.includes(subject) && <Check size={15}/>}</button>)}</div> : <div className="learning-options">{['Science','Commerce','Arts / Humanities','Vocational / Other','Not sure yet'].map((item) => <button type="button" key={item} onClick={() => setStream(item)} className={stream === item ? 'learning-option selected' : 'learning-option'}><span>{item === 'Science' ? '⚗' : item === 'Commerce' ? '↗' : item === 'Arts / Humanities' ? '✳' : item === 'Not sure yet' ? '✦' : '◎'}</span><div><b>{item}</b><small>{item === 'Not sure yet' ? 'You can explore options as you go' : 'Your current academic stream'}</small></div>{stream === item && <Check size={16}/>}</button>)}</div>}</div>}
        {step === 2 && <div className="onboarding-content"><div className="onboarding-icon"><Target size={21}/></div><div className="onboarding-kicker">WHAT WOULD HELP YOU MOST?</div><h2>What's your main goal?</h2><p>This gives your Starlight journey a starting direction, not a fixed destination.</p><div className="goal-options">{['Discover careers that suit me','Understand my strengths','Explore subjects and streams','Plan my next academic steps','Find skills and projects to try'].map((item) => <button type="button" key={item} onClick={() => setGoal(item)} className={goal === item ? 'goal-option selected' : 'goal-option'}><span>{goal === item ? <Check size={15}/> : <i/>}</span>{item}</button>)}</div><div className="onboarding-summary"><Sparkles size={17}/><p><b>Your profile starting point</b><br/>Class {standard} · {standard === '10th' ? `${subjects.length} subjects selected` : (stream || 'Stream not selected')} · {style.toLowerCase()}</p></div></div>}
        <div className="onboarding-actions"><button className="onboarding-back" onClick={() => step === 0 ? onBack() : setStep((value) => value - 1)}><ArrowLeft size={16}/>{step === 0 ? 'Back to signup' : 'Back'}</button><button className="onboarding-next" onClick={() => step < 2 ? setStep((value) => value + 1) : finish()}>{step === 2 ? 'Finish profile setup' : 'Continue'} <ArrowRight size={16}/></button></div>
      </section>
    </section>
    <p className="onboarding-privacy">Your profile helps personalize the experience. Your career discovery questionnaire is the next step after setup.</p>
  </main>
}
