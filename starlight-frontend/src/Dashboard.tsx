
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Award, BookOpen, Brain, BriefcaseBusiness, Check, ChevronDown,
  GraduationCap, Lightbulb, Map, Menu, MessageCircle, Search,
  Sparkles, Target, X, ArrowRight, ArrowUpRight, UserRound,
  Settings, Bell, ShieldCheck, Save, LockKeyhole
} from 'lucide-react'
import NovaCompanion, { NovaStarIcon } from './NovaCompanion'
import CareerJourney from './CareerJourney'

type Tab =
  | 'Journey' | 'Achievements' | 'Challenges' | 'Dashboard'
  | 'Assessment' | 'Recommendations' | 'Roadmap' | 'Resources'
  | 'Navigator' | 'Toolkit' | 'AI Mentor' | 'Profile' | 'Settings'

const nav: { label: Tab; icon: typeof Map }[] = [
  { label: 'Dashboard', icon: GraduationCap },
  { label: 'Journey', icon: Map },
  { label: 'Resources', icon: BookOpen },
  { label: 'AI Mentor', icon: MessageCircle },
  { label: 'Profile', icon: UserRound },
  { label: 'Settings', icon: Settings }
]

const assessmentQuestions = [
  {
    category: 'Creative thinking',
    question: 'Which activity sounds most exciting to you?',
    options: [
      'Designing a poster, app or story',
      'Solving a puzzle or analysing data',
      'Helping someone understand a difficult idea',
      'Planning an event or small business'
    ]
  },
  {
    category: 'Problem solving',
    question: 'When you face a tricky problem, what do you usually do first?',
    options: [
      'Imagine different ways to approach it',
      'Break it into smaller logical steps',
      'Talk it through with someone',
      'Organise a plan and take action'
    ]
  },
  {
    category: 'Learning style',
    question: 'Which project would you choose for a free afternoon?',
    options: [
      'Create something original',
      'Experiment and find out how something works',
      'Volunteer or support a group',
      'Build a plan for a club or fundraiser'
    ]
  },
  {
    category: 'Work environment',
    question: 'Which kind of task would keep you interested?',
    options: [
      'Making ideas visible and engaging',
      'Investigating how things work',
      'Listening, teaching or guiding people',
      'Coordinating people and resources'
    ]
  },
  {
    category: 'Motivation',
    question: 'What makes a project feel rewarding to you?',
    options: [
      'Seeing an original idea come to life',
      'Finding a clear answer to a challenge',
      'Knowing I made a positive difference',
      'Reaching a goal with a team'
    ]
  }
]

const challenges = [
  {
    tag: '10 MIN · CREATIVE',
    title: 'Tell a story in 6 frames',
    desc: 'Try a journalist’s eye for observation and storytelling.',
    xp: '40 XP',
    tone: 'peach'
  },
  {
    tag: '15 MIN · LOGIC',
    title: 'Crack the pattern',
    desc: 'A quick puzzle inspired by analytical problem-solving.',
    xp: '50 XP',
    tone: 'blue'
  },
  {
    tag: '12 MIN · PEOPLE',
    title: 'Step into their shoes',
    desc: 'Practise empathy with a real-world perspective challenge.',
    xp: '40 XP',
    tone: 'sage'
  }
]

type DashboardProps = {
  initialStandard?: string
}

type NovaMessage = {
  role: 'assistant' | 'user'
  content: string
  sources?: { title: string; url: string }[]
  image_url?: string | null
  image_error?: string | null
  flowchart?: string | null
  visual_type?: string
}

function App({ initialStandard = '11th' }: DashboardProps) {
  const [tab, setTab] = useState<Tab>('Dashboard')
  const [menu, setMenu] = useState(false)
  const [level, setLevel] = useState(initialStandard)
  const [levelOpen, setLevelOpen] = useState(false)
  const [chat, setChat] = useState(false)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<NovaMessage[]>([
    {
      role: 'assistant',
      content:
        'Hey explorer! ✨ I’m Nova, your Starlight career guide. Ask me about careers, subjects or your next step.'
    }
  ])
  const [chatSending, setChatSending] = useState(false)
  const [done, setDone] = useState<string[]>([])
  const [assessmentIndex, setAssessmentIndex] = useState(0)
  const [assessmentAnswers, setAssessmentAnswers] = useState<number[]>([])
  const [assessmentFinished, setAssessmentFinished] = useState(false)
  const [resourceFilter, setResourceFilter] = useState('All')
  const [savedResources, setSavedResources] = useState<string[]>([])

  const savedStudent = (() => {
    try {
      return JSON.parse(localStorage.getItem('starlight_student') || '{}')
    } catch {
      return {}
    }
  })()

  const savedPreferences = (() => {
    try {
      return JSON.parse(
        localStorage.getItem('starlight_profile_preferences') || '{}'
      )
    } catch {
      return {}
    }
  })()

  const [profileName, setProfileName] = useState(savedStudent.full_name || '')
  const [profileEmail, setProfileEmail] = useState(savedStudent.email || '')
  const [profileInterests, setProfileInterests] = useState(
    (savedPreferences.favoriteSubjects || []).join(', ')
  )
  const [profileGoal, setProfileGoal] = useState(
    savedPreferences.goal || 'Explore career options'
  )
  const [profileSaved, setProfileSaved] = useState(false)

  const [settingsTab, setSettingsTab] = useState('Preferences')
  const [emailUpdates, setEmailUpdates] = useState(false)
  const [weeklySummary, setWeeklySummary] = useState(true)
  const [progressReminders, setProgressReminders] = useState(true)
  const [profileVisibility, setProfileVisibility] = useState(false)

  const [workflowSummary, setWorkflowSummary] = useState({
    percent: 0,
    stage: 'Interest questionnaire',
    readyModules: 0,
    career: 'Not selected'
  })

  useEffect(() => {
    let active = true
    const token = localStorage.getItem('starlight_token')
    if (!token) return

    const apiBase = (
      import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '')

    fetch(`${apiBase}/workflow/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async response => {
        const result = await response.json().catch(() => ({}))
        if (!response.ok) {
          throw new Error(result.message || 'Unable to load workflow')
        }
        if (!active) return

        const order = [
          'interests',
          'suggestions',
          'career',
          'aptitude',
          'skills',
          'analysis',
          'reality',
          'roadmap',
          'learning'
        ]

        const stage = result.workflow?.current_stage || 'interests'
        const index = Math.max(0, order.indexOf(stage))
        const percent = Math.round((index / (order.length - 1)) * 100)
        const ready = (result.activities || []).filter((item: any) =>
          ['ready', 'completed'].includes(item.status)
        ).length

        setWorkflowSummary({
          percent,
          stage:
            stage === 'interests'
              ? 'Interest questionnaire'
              : stage === 'suggestions'
                ? 'Career suggestions'
                : stage === 'career'
                  ? 'Choose a career'
                  : stage === 'aptitude'
                    ? 'Aptitude test'
                    : stage === 'skills'
                      ? 'Career skill test'
                      : stage === 'analysis'
                        ? 'Results review'
                        : stage === 'reality'
                          ? 'Career reality check'
                          : stage === 'roadmap'
                            ? 'Personalized roadmap'
                            : 'Learning dashboard',
          readyModules: ready,
          career: result.workflow?.selected_career_name || 'Not selected'
        })
      })
      .catch(() => {
        if (active) {
          setWorkflowSummary({
            percent: 0,
            stage: 'Interest questionnaire',
            readyModules: 0,
            career: 'Not selected'
          })
        }
      })

    return () => {
      active = false
    }
  }, [tab])

  const changeStandard = async (value: string) => {
    setLevel(value)
    setLevelOpen(false)

    const token = localStorage.getItem('starlight_token')
    if (!token) return

    const apiBase = (
      import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '')

    try {
      const response = await fetch(`${apiBase}/students/standard`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          standard: Number.parseInt(value, 10)
        })
      })

      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(result.message || 'Could not update your class.')
      }

      const student = JSON.parse(
        localStorage.getItem('starlight_student') || '{}'
      )
      student.current_standard = value
      localStorage.setItem('starlight_student', JSON.stringify(student))
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : 'Could not update your class.'
      )
    }
  }

  // NOVA CHAT: sends short-answer and visual-response preferences to the API.
  const send = async () => {
    const content = message.trim()
    if (!content || chatSending) return

    const history = messages.slice(-8).map(item => ({
      role: item.role,
      content: item.content
    }))

    setMessages(prev => [...prev, { role: 'user', content }])
    setMessage('')

    const token = localStorage.getItem('starlight_token')

    if (!token) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: 'Please log in to your Starlight account to chat with Nova.'
        }
      ])
      return
    }

    setChatSending(true)

    const apiBase = (
      import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '')

    try {
      const response = await fetch(`${apiBase}/mentor/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          message: content,
          history,
          context: {
            page: tab,
            selectedCareer:
              workflowSummary.career === 'Not selected'
                ? null
                : workflowSummary.career,
            currentActivity: workflowSummary.stage,
            class: level
          },
          response_preferences: {
            style: 'short and simple',
            language: 'match_user_language',
            answer_format: 'simple_points',
            default_points: '3_to_6',
            use_real_life_examples: true,
            explain_for_school_students: true,
            include_flowchart_when_requested: true,
            generate_image_when_requested: true,
            include_sources_when_available: true
          }
        })
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          result.message || `Nova could not respond (${response.status}).`
        )
      }

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content:
            result.reply ||
            'I could not prepare a response. Please try again.',
          sources: Array.isArray(result.sources) ? result.sources : [],
          image_url: result.image_url || null,
          image_error: result.image_error || null,
          flowchart: result.flowchart || null,
          visual_type: result.visual_type || undefined
        }
      ])
    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content:
            error instanceof Error
              ? error.message
              : 'Nova could not connect. Please try again.'
        }
      ])
    } finally {
      setChatSending(false)
    }
  }

  const startPrompt = (prompt: string) => {
    setMessage(prompt)
    setChat(true)
  }

  const resetChat = () => {
    setMessages([
      {
        role: 'assistant',
        content:
          'Hey explorer! ✨ I’m Nova, your Starlight career guide. Ask me about careers, subjects or your next step.'
      }
    ])
    setMessage('')
  }

  const pageTitle =
    tab === 'Assessment'
      ? 'Discover your strengths'
      : tab === 'Recommendations'
        ? 'Career paths to explore'
        : tab === 'Roadmap'
          ? 'Your personal roadmap'
          : tab === 'Resources'
            ? 'Learning resources'
            : tab === 'Journey'
              ? 'Your career discovery journey'
              : tab === 'AI Mentor'
                ? 'Your AI career mentor'
                : tab === 'Profile'
                  ? 'Your explorer profile'
                  : tab === 'Settings'
                    ? 'Your preferences & settings'
                    : tab

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-symbol">
            <NovaStarIcon size={25} />
          </span>
          starlight<span className="gold">.</span>
        </a>

        <nav className={menu ? 'main-nav open' : 'main-nav'}>
          {nav.map(n => {
            const I = n.icon
            return (
              <button
                key={n.label}
                className={tab === n.label ? 'nav-item active' : 'nav-item'}
                onClick={() => {
                  setTab(n.label)
                  setMenu(false)
                }}
              >
                <I size={15} />
                {n.label}
                {n.label === 'AI Mentor' && <i />}
              </button>
            )
          })}
        </nav>

        <div className="top-actions">
          <button
            className="icon-button"
            aria-label="Search careers"
            onClick={() => setTab('Journey')}
          >
            <Search size={17} />
          </button>
          <button
            className="profile"
            onClick={() => setTab('Profile')}
            aria-label="Open profile"
          >
            T<span>✦</span>
          </button>
          <button
            className="mobile-toggle"
            onClick={() => setMenu(!menu)}
            aria-label="Toggle menu"
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main className="workspace">
        <div className="page-heading">
          <div>
            <div className="breadcrumb">
              YOUR SPACE <span>/</span> {tab.toUpperCase()}
            </div>
            <h1>{pageTitle}</h1>
            <p>Small discoveries today. More possibilities tomorrow.</p>
            <small className="preview-mode-note">
              Your student account is connected · Your saved career journey
              appears here
            </small>
          </div>

          <div className="heading-actions">
            <div className="level-wrap">
              <button
                className="level-select"
                onClick={() => setLevelOpen(!levelOpen)}
              >
                <GraduationCap size={15} />
                Class {level}
                <ChevronDown size={14} />
              </button>

              {levelOpen && (
                <div className="level-menu">
                  {['10th', '11th', '12th'].map(x => (
                    <button key={x} onClick={() => void changeStandard(x)}>
                      {x}
                      {x === level && <Check size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button className="mentor-button" onClick={() => setChat(true)}>
              <MessageCircle size={15} /> Ask Nova
            </button>
          </div>
        </div>

        <section className="welcome">
          <div className="welcome-icon">✦</div>
          <div className="welcome-copy">
            <small>YOUR CAREER DISCOVERY JOURNEY</small>
            <h2>Look at you, explorer!</h2>
            <p>
              Your next step: {workflowSummary.stage}. Keep following what
              makes you curious.
            </p>
          </div>

          <div className="progress-wrap">
            <div
              className="progress-ring"
              style={{
                background: `conic-gradient(#527d91 0 ${workflowSummary.percent}%,#e7eff0 ${workflowSummary.percent}% 100%)`
              }}
            >
              <b>
                {workflowSummary.percent}
                <small>%</small>
              </b>
            </div>
            <span>
              <b>Journey progress</b>
              <small>{workflowSummary.readyModules} learning modules ready</small>
            </span>
          </div>

          <div className="streak">
            <b>
              <Sparkles size={17} /> Your direction
            </b>
            <p>{workflowSummary.career}</p>
            <small>Progress at your own pace</small>
            <div className="spark-bars">
              <i /><i /><i /><i /><i /><i /><i />
            </div>
          </div>
        </section>

        {tab === 'Journey' && (
          <CareerJourney
            initialStandard={level}
            onAskNova={() => setChat(true)}
          />
        )}

        {tab === 'Achievements' && (
          <section className="content-panel">
            <small>YOUR LITTLE WINS</small>
            <h2>Achievements & badges</h2>
            <div className="tile-grid">
              {[
                ['✦', 'First Spark', 'Started your discovery journey', true],
                ['◉', 'Curious Mind', 'Completed the interest check-in', true],
                ['♨', 'Momentum Maker', 'Return for three days in a row', false],
                ['⌖', 'Path Explorer', 'Explore three career worlds', false]
              ].map(a => (
                <article className="tile" key={String(a[1])}>
                  <span>{a[0]}</span>
                  <b>{a[1]}</b>
                  <p>{a[2]}</p>
                  <small>{a[3] ? 'BADGE UNLOCKED' : 'KEEP EXPLORING'}</small>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === 'Challenges' && (
          <section className="content-panel">
            <small>LEARN BY TRYING</small>
            <h2>Choose a mini challenge</h2>
            <div className="tile-grid">
              {challenges.map(c => (
                <article className={`challenge ${c.tone}`} key={c.title}>
                  <small>{c.tag}</small>
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                  <button
                    disabled={done.includes(c.title)}
                    onClick={() => setDone([...done, c.title])}
                  >
                    {done.includes(c.title)
                      ? 'Completed'
                      : `Start challenge · ${c.xp}`}
                    <ArrowRight size={14} />
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === 'Dashboard' && (
          <section className="standard-dashboard">
            <div className="standard-welcome">
              <div>
                <small>YOUR CLASS {level.toUpperCase()} LEARNING SPACE</small>
                <h2>
                  {level === '10th'
                    ? 'Explore what makes you curious.'
                    : level === '11th'
                      ? 'Connect your interests with possibilities.'
                      : 'Turn your direction into confident next steps.'}
                </h2>
                <p>
                  {level === '10th'
                    ? 'Discover your strengths, explore streams and learn about different career worlds before choosing your next academic step.'
                    : level === '11th'
                      ? 'Explore careers connected to your subjects, build practical skills and test your interests through guided challenges.'
                      : 'Compare career pathways, explore entrance and college options, and organise the steps you want to take after school.'}
                </p>
              </div>
              <div className="standard-illustration">
                <span>✦</span><i>✧</i><b>{level.replace('th', '')}</b>
              </div>
            </div>

            <div className="standard-stat-grid">
              <article>
                <small>JOURNEY PROGRESS</small>
                <b>{workflowSummary.percent}%</b>
                <span>Based on your current workflow stage</span>
              </article>
              <article>
                <small>CAREER GOAL</small>
                <b className="stat-career">{workflowSummary.career}</b>
                <span>
                  {workflowSummary.career === 'Not selected'
                    ? 'Choose a career to begin'
                    : 'Your current exploration goal'}
                </span>
              </article>
              <article>
                <small>LEARNING MODULES</small>
                <b>{workflowSummary.readyModules}</b>
                <span>Ready or completed modules</span>
              </article>
            </div>

            <div className="standard-lower-grid">
              <article className="standard-card">
                <div className="standard-card-heading">
                  <div>
                    <small>RECOMMENDED FOR YOU</small>
                    <h3>
                      {level === '10th'
                        ? 'Explore your next step'
                        : level === '11th'
                          ? 'Connect subjects to careers'
                          : 'Plan your next chapter'}
                    </h3>
                  </div>
                  <span>✦</span>
                </div>
                <ul>
                  {(level === '10th'
                    ? [
                        'Explore Science, Commerce and Arts pathways',
                        'Try a strengths and interests activity',
                        'Discover career worlds through mini quests'
                      ]
                    : level === '11th'
                      ? [
                          'Explore careers related to your stream',
                          'Build one practical skill this month',
                          'Compare career paths and their requirements'
                        ]
                      : [
                          'Create a college and entrance-exam shortlist',
                          'Review eligibility and application timelines',
                          'Build a focused preparation roadmap'
                        ]
                  ).map(item => (
                    <li key={item}>
                      <span>✓</span>{item}
                    </li>
                  ))}
                </ul>
                <button onClick={() => setTab('Journey')}>
                  {level === '10th'
                    ? 'Start career discovery'
                    : level === '11th'
                      ? 'Explore career pathways'
                      : 'Build your post-school plan'}
                  <ArrowRight size={14} />
                </button>
              </article>

              <article className="standard-card focus-card">
                <small>YOUR NEXT MILESTONE</small>
                <div className="focus-icon"><Target size={20} /></div>
                <h3>
                  {level === '10th'
                    ? 'Discover your interests'
                    : level === '11th'
                      ? 'Explore real career roles'
                      : 'Build your post-school plan'}
                </h3>
                <p>
                  {level === '10th'
                    ? 'Start with what you enjoy and notice the subjects and activities that spark your curiosity.'
                    : level === '11th'
                      ? 'Look beyond job titles and understand the tasks, skills and learning behind real careers.'
                      : 'Bring your career interests together with practical college and preparation steps.'}
                </p>
                <button onClick={() => setTab('Journey')}>
                  Continue your journey <ArrowRight size={14} />
                </button>
              </article>
            </div>
          </section>
        )}

        {tab === 'Assessment' && (
          <section className="assessment-page">
            {!assessmentFinished ? (
              <div className="assessment-shell">
                <div className="assessment-intro">
                  <div className="assessment-icon"><Brain size={23} /></div>
                  <small>YOUR DISCOVERY CHECK-IN</small>
                  <h2>There’s more than one way to shine.</h2>
                  <p>
                    Answer these short reflection questions based on what feels
                    most like you. There are no right or wrong answers.
                  </p>
                </div>

                <div className="assessment-card">
                  <div className="assessment-progress-head">
                    <span>QUESTION {assessmentIndex + 1} OF {assessmentQuestions.length}</span>
                    <span>
                      {Math.round(
                        (assessmentIndex / assessmentQuestions.length) * 100
                      )}% COMPLETE
                    </span>
                  </div>
                  <div className="assessment-track">
                    <i
                      style={{
                        width: `${(assessmentIndex / assessmentQuestions.length) * 100}%`
                      }}
                    />
                  </div>
                  <small className="assessment-category">
                    {assessmentQuestions[assessmentIndex].category.toUpperCase()}
                  </small>
                  <h3>{assessmentQuestions[assessmentIndex].question}</h3>
                  <div className="assessment-options">
                    {assessmentQuestions[assessmentIndex].options.map(
                      (option, i) => (
                        <button
                          key={option}
                          className={
                            assessmentAnswers[assessmentIndex] === i
                              ? 'chosen'
                              : ''
                          }
                          onClick={() =>
                            setAssessmentAnswers(prev => {
                              const next = [...prev]
                              next[assessmentIndex] = i
                              return next
                            })
                          }
                        >
                          <span>{String.fromCharCode(65 + i)}</span>
                          {option}
                          {assessmentAnswers[assessmentIndex] === i && (
                            <Check size={16} />
                          )}
                        </button>
                      )
                    )}
                  </div>
                  <div className="assessment-actions">
                    <button
                      className="assessment-back"
                      disabled={assessmentIndex === 0}
                      onClick={() => setAssessmentIndex(v => v - 1)}
                    >
                      Back
                    </button>
                    <button
                      className="assessment-next"
                      disabled={assessmentAnswers[assessmentIndex] === undefined}
                      onClick={() => {
                        if (assessmentIndex === assessmentQuestions.length - 1) {
                          setAssessmentFinished(true)
                        } else {
                          setAssessmentIndex(v => v + 1)
                        }
                      }}
                    >
                      {assessmentIndex === assessmentQuestions.length - 1
                        ? 'See my reflection'
                        : 'Next question'}
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
                <p className="assessment-note">
                  This is a reflection activity, not a psychological or
                  aptitude test. Your answers are not saved to an account yet.
                </p>
              </div>
            ) : (
              <div className="assessment-result">
                <div className="assessment-icon"><Sparkles size={24} /></div>
                <small>YOUR REFLECTION SUMMARY</small>
                <h2>Your interests are a starting point, not a label.</h2>
                <p>
                  Here are the themes you chose most often. Use them to
                  explore, not to limit your options.
                </p>
                <div className="reflection-grid">
                  {[
                    'Creative thinking',
                    'Problem solving',
                    'Learning style',
                    'Work environment'
                  ].map((label, i) => (
                    <article key={label}>
                      <small>{label.toUpperCase()}</small>
                      <b>
                        {[
                          'Ideas & expression',
                          'Analysis & discovery',
                          'Hands-on exploration',
                          'Your preferred setting'
                        ][assessmentAnswers[i] ?? 0]}
                      </b>
                    </article>
                  ))}
                </div>
                <div className="reflection-actions">
                  <button
                    onClick={() => {
                      setAssessmentIndex(0)
                      setAssessmentAnswers([])
                      setAssessmentFinished(false)
                    }}
                  >
                    Retake check-in
                  </button>
                  <button onClick={() => setTab('Recommendations')}>
                    View career ideas <ArrowRight size={15} />
                  </button>
                </div>
                <p className="assessment-note">
                  Demo summary based on your selected responses. A validated
                  scoring and recommendation engine will be developed separately.
                </p>
              </div>
            )}
          </section>
        )}

        {tab === 'Recommendations' && (
          <section className="recommendations-page">
            <div className="recommendations-intro">
              <div className="assessment-icon"><Sparkles size={22} /></div>
              <small>CAREER PATHS TO EXPLORE</small>
              <h2>Possibilities that may interest you.</h2>
              <p>
                Use these career ideas as starting points. Explore the work,
                subjects and skills behind each path before making decisions.
              </p>
            </div>

            <div className="recommendation-demo-note">
              <Lightbulb size={16} />
              <span>
                <b>Preview recommendations</b> · Match percentages below are
                illustrative demo values, not calculated from your assessment answers.
              </span>
            </div>

            <div className="recommendation-grid">
              {(level === '10th'
                ? [
                    {
                      name: 'UX / UI Designer',
                      area: 'Design & technology',
                      match: '92%',
                      desc: 'Combines creativity with understanding how people use apps and websites.',
                      skills: ['Visual thinking', 'Empathy', 'Prototyping'],
                      path: 'Explore design, technology and communication subjects; try redesigning a simple app screen.'
                    },
                    {
                      name: 'Psychologist',
                      area: 'People & behaviour',
                      match: '86%',
                      desc: 'Studies how people think, feel and behave, and supports their wellbeing.',
                      skills: ['Listening', 'Observation', 'Research'],
                      path: 'Explore psychology and biology; practise active listening and read introductory psychology material.'
                    },
                    {
                      name: 'Data Analyst',
                      area: 'Logic & discovery',
                      match: '81%',
                      desc: 'Finds patterns in information and explains what the data reveals.',
                      skills: ['Mathematics', 'Critical thinking', 'Data visualisation'],
                      path: 'Build confidence in mathematics and spreadsheets; try analysing a small public dataset.'
                    }
                  ]
                : level === '11th'
                  ? [
                      {
                        name: 'Software Developer',
                        area: 'Technology & engineering',
                        match: '91%',
                        desc: 'Designs and builds software, websites or applications to solve practical problems.',
                        skills: ['Programming', 'Problem solving', 'Teamwork'],
                        path: 'Strengthen mathematics and computing fundamentals; build a small web or Python project.'
                      },
                      {
                        name: 'Psychologist',
                        area: 'People & behaviour',
                        match: '87%',
                        desc: 'Uses research and evidence to understand behaviour and support people.',
                        skills: ['Communication', 'Research', 'Empathy'],
                        path: 'Explore psychology pathways and degree requirements; read about research methods and human behaviour.'
                      },
                      {
                        name: 'Product Designer',
                        area: 'Design & technology',
                        match: '83%',
                        desc: 'Shapes useful digital or physical products by combining user needs and design decisions.',
                        skills: ['Creativity', 'User research', 'Prototyping'],
                        path: 'Practise design fundamentals; create a case study for improving an everyday product.'
                      }
                    ]
                  : [
                      {
                        name: 'Computer Science',
                        area: 'Technology & engineering',
                        match: '91%',
                        desc: 'A broad pathway into software, systems, data, AI and other computing fields.',
                        skills: ['Programming', 'Mathematics', 'Analytical thinking'],
                        path: 'Compare degree programmes, eligibility and entrance requirements; shortlist colleges and build projects.'
                      },
                      {
                        name: 'Psychology',
                        area: 'People & behaviour',
                        match: '87%',
                        desc: 'A pathway into understanding behaviour, research and people-focused professions.',
                        skills: ['Research', 'Communication', 'Critical thinking'],
                        path: 'Compare recognised undergraduate programmes, admission criteria and future specialisations.'
                      },
                      {
                        name: 'Design',
                        area: 'Design & creativity',
                        match: '83%',
                        desc: 'A pathway into communication, interaction, product and experience design.',
                        skills: ['Visual communication', 'Research', 'Creative problem solving'],
                        path: 'Review design programme portfolios and entrance processes; prepare a small portfolio of projects.'
                      }
                    ]
              ).map((career, i) => (
                <article className="recommendation-card" key={career.name}>
                  <div className="recommendation-top">
                    <span className="career-number">0{i + 1}</span>
                    <span className="match-pill">{career.match} demo match</span>
                  </div>
                  <small>{career.area.toUpperCase()}</small>
                  <h3>{career.name}</h3>
                  <p>{career.desc}</p>
                  <div className="career-skills">
                    <b>Skills to explore</b>
                    <div>
                      {career.skills.map(skill => (
                        <span key={skill}>{skill}</span>
                      ))}
                    </div>
                  </div>
                  <div className="career-path">
                    <b>Your next step</b>
                    <p>{career.path}</p>
                  </div>
                  <button onClick={() => setTab('AI Mentor')}>
                    Ask mentor about this path <ArrowUpRight size={14} />
                  </button>
                </article>
              ))}
            </div>

            <p className="recommendation-footnote">
              Career information is introductory. Requirements, courses and
              eligibility vary by institution and can change. Verify details
              with official colleges and exam authorities before applying.
            </p>
          </section>
        )}

        {tab === 'Roadmap' && (
          <section className="roadmap-page">
            <div className="roadmap-hero">
              <div>
                <small>YOUR NEXT STEPS · CLASS {level.toUpperCase()}</small>
                <h2>A direction is built one small step at a time.</h2>
                <p>
                  This flexible starter plan helps you explore a career
                  direction without locking you into one choice. Adjust it as
                  your interests grow.
                </p>
              </div>
              <div className="roadmap-orbit">
                <span>✦</span><b>✧</b><i>01</i>
              </div>
            </div>

            <div className="roadmap-overview">
              <article>
                <small>PLAN LENGTH</small><b>4 weeks</b>
                <span>A starter exploration plan</span>
              </article>
              <article>
                <small>FOCUS</small>
                <b>{level === '10th' ? 'Discover' : 'Explore & prepare'}</b>
                <span>Based on your selected class</span>
              </article>
              <article>
                <small>YOUR APPROACH</small><b>At your pace</b>
                <span>Pause or repeat any activity</span>
              </article>
            </div>

            <div className="roadmap-content">
              <div className="roadmap-timeline">
                <div className="roadmap-section-heading">
                  <div>
                    <small>YOUR EXPLORATION PLAN</small>
                    <h3>Four steps to get moving</h3>
                  </div>
                  <span className="roadmap-tag">FLEXIBLE PLAN</span>
                </div>

                {(level === '10th'
                  ? [
                      ['WEEK 01', 'Notice what interests you', 'Write down three subjects or activities you enjoy and why.', 'Save a short interests list', '15–20 min'],
                      ['WEEK 02', 'Explore academic pathways', 'Compare Science, Commerce and Arts/Humanities based on subjects and interests.', 'Create a simple pathway comparison', '30 min'],
                      ['WEEK 03', 'Meet different careers', 'Choose two careers and learn about their daily tasks, skills and study routes.', 'Make two career snapshots', '30–45 min'],
                      ['WEEK 04', 'Reflect and discuss', 'Talk through your shortlist with a trusted teacher, counsellor or family member.', 'Write down questions for guidance', '20 min']
                    ]
                  : level === '11th'
                    ? [
                        ['WEEK 01', 'Connect subjects to interests', 'List the topics you enjoy in your current subjects and the skills they use.', 'Create a subject-to-skill map', '20 min'],
                        ['WEEK 02', 'Research career pathways', 'Explore three roles related to your interests, including their work and study routes.', 'Compare three career profiles', '40 min'],
                        ['WEEK 03', 'Try a practical mini project', 'Choose a small project that lets you practise one skill used in a career you are exploring.', 'Complete a mini project', '1–2 hours'],
                        ['WEEK 04', 'Review and refine', 'Reflect on what you enjoyed, what challenged you and what you want to learn next.', 'Choose one next learning goal', '20 min']
                      ]
                    : [
                        ['WEEK 01', 'Shortlist your direction', 'Select up to three career or degree areas and note why each interests you.', 'Create a focused shortlist', '30 min'],
                        ['WEEK 02', 'Check courses and eligibility', 'Compare recognised courses, admission criteria, entrance routes and official timelines.', 'Build a college/course comparison', '45–60 min'],
                        ['WEEK 03', 'Plan preparation', 'Identify the subjects, skills, portfolio work or exam preparation relevant to your shortlist.', 'Draft a weekly preparation schedule', '45 min'],
                        ['WEEK 04', 'Review your next actions', 'Confirm questions with official institutions or a qualified counsellor and update your plan.', 'Write your next 3 actions', '30 min']
                      ]
                ).map((step, i) => (
                  <article className="roadmap-step" key={step[0]}>
                    <div className="roadmap-step-marker">{i + 1}</div>
                    <div className="roadmap-step-body">
                      <div className="roadmap-step-meta">
                        <small>{step[0]}</small><span>{step[4]}</span>
                      </div>
                      <h4>{step[1]}</h4>
                      <p>{step[2]}</p>
                      <div className="roadmap-deliverable">
                        <Check size={14} />
                        <span><b>Small outcome:</b> {step[3]}</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <aside className="roadmap-side">
                <div className="roadmap-side-card">
                  <span className="roadmap-side-icon"><Lightbulb size={19} /></span>
                  <small>KEEP IT REALISTIC</small>
                  <h3>Progress, not pressure.</h3>
                  <p>
                    You can change your mind. A roadmap is a guide for
                    exploration, not a promise or a fixed career decision.
                  </p>
                </div>
                <div className="roadmap-side-card roadmap-side-soft">
                  <small>BEFORE YOU DECIDE</small>
                  <h3>Check reliable information.</h3>
                  <ul>
                    <li>Verify course details with official institutions.</li>
                    <li>Check current eligibility and entrance rules.</li>
                    <li>Discuss important choices with a trusted adult or counsellor.</li>
                  </ul>
                </div>
                <button
                  className="roadmap-mentor-link"
                  onClick={() => setChat(true)}
                >
                  Discuss my next step with the mentor <ArrowRight size={14} />
                </button>
              </aside>
            </div>

            <p className="roadmap-disclaimer">
              This older exploration template is a general starting point. Use
              Career Journey for your selected-career roadmap and saved learning progress.
            </p>
          </section>
        )}

        {tab === 'Navigator' && (
          <section className="content-panel">
            <small>CAREER EXPLORATION</small>
            <h2>Where could curiosity take you?</h2>
            <p className="intro">
              Explore career worlds. These are starting points — not boxes to
              put yourself in.
            </p>
            <div className="navigator-grid">
              {[
                'Journalism & Media',
                'Technology & Engineering',
                'Psychology & People',
                'Science & Research',
                'Design & Creativity',
                'Business & Entrepreneurship'
              ].map((x, i) => (
                <button className="navigator-card" key={x}>
                  <span>{['✍️', '⚙️', '💬', '🔬', '🎨', '💡'][i]}</span>
                  <b>{x}</b><ArrowUpRight size={16} />
                </button>
              ))}
            </div>
          </section>
        )}

        {tab === 'Resources' && (
          <section className="resources-page">
            <div className="resources-hero">
              <div>
                <small>YOUR LEARNING LIBRARY · CLASS {level.toUpperCase()}</small>
                <h2>Find something useful. Learn at your own pace.</h2>
                <p>
                  Explore study support, career information and practical
                  skill-building ideas. Start small and choose resources that
                  match your current goals.
                </p>
              </div>
              <div className="resources-hero-art">
                <BookOpen size={38} /><span>✦</span>
              </div>
            </div>

            <div className="resource-summary">
              <div><b>{savedResources.length}</b><span>Saved for later</span></div>
              <p>
                Save a resource to build your personal reading list on this
                device preview.
              </p>
            </div>

            <div className="resource-filter-row">
              <div>
                <small>BROWSE BY TYPE</small>
                <div className="resource-filters">
                  {['All', 'Study', 'Career', 'Skills'].map(f => (
                    <button
                      key={f}
                      className={resourceFilter === f ? 'selected' : ''}
                      onClick={() => setResourceFilter(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <span className="resource-count">
                {resourceFilter === 'All' ? 6 : 2} resources
              </span>
            </div>

            <div className="resource-grid">
              {[
                {
                  title: 'Subject & syllabus guide',
                  type: 'Study',
                  tag: 'ACADEMIC SUPPORT',
                  desc: level === '10th'
                    ? 'Review your current subjects and understand the topics you will study next.'
                    : 'Use your current syllabus to organise topics, revision and questions for teachers.',
                  format: 'Reading guide',
                  icon: '📘',
                  tip: 'Start with the official board or school syllabus.'
                },
                {
                  title: 'Concept practice session',
                  type: 'Study',
                  tag: 'BUILD FOUNDATIONS',
                  desc: 'Choose one topic you find challenging, revise the core idea and practise a few questions.',
                  format: 'Guided activity',
                  icon: '✏️',
                  tip: 'Keep a short list of doubts to discuss with your teacher.'
                },
                {
                  title: 'Career role explorer',
                  type: 'Career',
                  tag: 'CAREER DISCOVERY',
                  desc: 'Research what people in a career actually do, the environments they work in and the problems they solve.',
                  format: 'Research activity',
                  icon: '🧭',
                  tip: 'Compare at least two roles before forming an opinion.'
                },
                {
                  title: 'Course & pathway comparison',
                  type: 'Career',
                  tag: 'PLAN YOUR OPTIONS',
                  desc: level === '12th'
                    ? 'Compare course names, recognised institutions, eligibility and admission routes.'
                    : 'Compare possible subjects, streams and future study routes without rushing your decision.',
                  format: 'Comparison worksheet',
                  icon: '🗂️',
                  tip: 'Verify current details with official institutions.'
                },
                {
                  title: 'Communication practice',
                  type: 'Skills',
                  tag: 'TRANSFERABLE SKILLS',
                  desc: 'Practise explaining an idea clearly, asking thoughtful questions and listening to feedback.',
                  format: '15-minute practice',
                  icon: '💬',
                  tip: 'Explain one concept to a friend in your own words.'
                },
                {
                  title: 'Mini project starter',
                  type: 'Skills',
                  tag: 'LEARN BY DOING',
                  desc: 'Choose a small project connected to an interest and document what you tried, learned and would improve.',
                  format: 'Hands-on activity',
                  icon: '🛠️',
                  tip: 'A small finished project is better than a huge unfinished one.'
                }
              ]
                .filter(r => resourceFilter === 'All' || r.type === resourceFilter)
                .map(r => (
                  <article className="resource-card" key={r.title}>
                    <div className="resource-card-top">
                      <span className="resource-emoji">{r.icon}</span>
                      <button
                        className={
                          savedResources.includes(r.title)
                            ? 'save-resource saved'
                            : 'save-resource'
                        }
                        onClick={() =>
                          setSavedResources(prev =>
                            prev.includes(r.title)
                              ? prev.filter(x => x !== r.title)
                              : [...prev, r.title]
                          )
                        }
                      >
                        {savedResources.includes(r.title) ? 'Saved ✓' : '＋ Save'}
                      </button>
                    </div>
                    <small>{r.tag}</small>
                    <h3>{r.title}</h3>
                    <p>{r.desc}</p>
                    <div className="resource-format">
                      <BookOpen size={13} />{r.format}
                    </div>
                    <div className="resource-tip">
                      <Lightbulb size={14} /><span>{r.tip}</span>
                    </div>
                  </article>
                ))}
            </div>

            <p className="resource-disclaimer">
              Resource library preview: these are guided activities and
              resource categories, not linked course materials. External
              resources and standard-specific content will be curated and
              verified before launch. Saved items currently remain only in
              this page session.
            </p>
          </section>
        )}

        {tab === 'Profile' && (
          <section className="profile-page">
            <div className="profile-hero">
              <div className="profile-avatar">✦</div>
              <div>
                <small>YOUR STARLIGHT IDENTITY</small>
                <h2>A space that grows with you.</h2>
                <p>
                  Keep your learning interests and goals up to date. You can
                  change these as you discover more about yourself.
                </p>
              </div>
              <span className="profile-class">CLASS {level.toUpperCase()}</span>
            </div>

            <div className="profile-layout">
              <section className="profile-form-card">
                <div className="profile-section-head">
                  <div><small>PERSONAL DETAILS</small><h3>About you</h3></div>
                  <UserRound size={19} />
                </div>

                <label className="profile-field">
                  Display name
                  <input
                    value={profileName}
                    onChange={e => {
                      setProfileName(e.target.value)
                      setProfileSaved(false)
                    }}
                    placeholder="Enter your name"
                  />
                </label>

                <label className="profile-field">
                  Email address
                  <input
                    type="email"
                    value={profileEmail}
                    onChange={e => {
                      setProfileEmail(e.target.value)
                      setProfileSaved(false)
                    }}
                    placeholder="Add your email address"
                  />
                </label>

                <label className="profile-field">
                  Current class
                  <select
                    value={level}
                    onChange={e => {
                      setLevel(e.target.value)
                      setProfileSaved(false)
                    }}
                  >
                    <option>10th</option>
                    <option>11th</option>
                    <option>12th</option>
                  </select>
                </label>

                <label className="profile-field">
                  Interests
                  <textarea
                    value={profileInterests}
                    onChange={e => {
                      setProfileInterests(e.target.value)
                      setProfileSaved(false)
                    }}
                    placeholder="For example: technology, drawing, helping people..."
                    rows={3}
                  />
                </label>

                <label className="profile-field">
                  Your current goal
                  <select
                    value={profileGoal}
                    onChange={e => {
                      setProfileGoal(e.target.value)
                      setProfileSaved(false)
                    }}
                  >
                    <option>Explore career options</option>
                    <option>Understand my strengths</option>
                    <option>Compare subjects and courses</option>
                    <option>Build useful skills</option>
                    <option>Prepare for higher education</option>
                  </select>
                </label>

                <div className="profile-save-row">
                  <button
                    className="profile-save"
                    onClick={() => {
                      localStorage.setItem(
                        'starlight_profile_preferences',
                        JSON.stringify({
                          ...savedPreferences,
                          standard: level,
                          favoriteSubjects: profileInterests
                            .split(',')
                            .map((item: string) => item.trim())
                            .filter(Boolean),
                          goal: profileGoal
                        })
                      )
                      setProfileSaved(true)
                    }}
                  >
                    <Save size={14} /> Save profile
                  </button>
                  {profileSaved && (
                    <span><Check size={14} /> Saved on this device</span>
                  )}
                </div>
              </section>

              <aside className="profile-side">
                <article className="profile-info-card">
                  <span><GraduationCap size={18} /></span>
                  <small>YOUR LEARNING SPACE</small>
                  <h3>Class {level}</h3>
                  <p>
                    Your dashboard currently shows learning activities and
                    guidance for this class.
                  </p>
                  <button onClick={() => setTab('Dashboard')}>
                    View my dashboard <ArrowRight size={13} />
                  </button>
                </article>

                <article className="profile-info-card soft">
                  <span><ShieldCheck size={18} /></span>
                  <small>YOUR DATA</small>
                  <h3>Your journey stays yours.</h3>
                  <p>
                    This is a frontend preview. Profile details are held only
                    in the current page session and are not sent to a server.
                  </p>
                </article>
              </aside>
            </div>
          </section>
        )}

        {tab === 'Settings' && (
          <section className="settings-page">
            <div className="settings-intro">
              <small>MAKE STARLIGHT YOURS</small>
              <h2>Choose how you want to learn.</h2>
              <p>
                Adjust your experience. You can revisit these preferences
                whenever you need.
              </p>
            </div>

            <div className="settings-layout">
              <nav className="settings-tabs">
                {['Preferences', 'Notifications', 'Privacy & account'].map(x => (
                  <button
                    key={x}
                    className={settingsTab === x ? 'active' : ''}
                    onClick={() => setSettingsTab(x)}
                  >
                    {x}
                    {x === 'Preferences'
                      ? <Settings size={15} />
                      : x === 'Notifications'
                        ? <Bell size={15} />
                        : <ShieldCheck size={15} />}
                  </button>
                ))}
              </nav>

              <section className="settings-card">
                {settingsTab === 'Preferences' && (
                  <>
                    <small>LEARNING EXPERIENCE</small>
                    <h3>Your preferences</h3>
                    <p className="settings-copy">
                      These choices help shape the experience shown in this preview.
                    </p>
                    <div className="settings-choice">
                      <div>
                        <b>Current class</b>
                        <small>Choose the class context for your dashboard.</small>
                      </div>
                      <select value={level} onChange={e => setLevel(e.target.value)}>
                        <option>10th</option><option>11th</option><option>12th</option>
                      </select>
                    </div>
                    <div className="settings-choice">
                      <div>
                        <b>Learning pace</b>
                        <small>Keep activities manageable and flexible.</small>
                      </div>
                      <span className="settings-value">Self-paced</span>
                    </div>
                    <div className="settings-choice">
                      <div>
                        <b>Content style</b>
                        <small>Explore with a mix of reading and activities.</small>
                      </div>
                      <span className="settings-value">Mixed learning</span>
                    </div>
                  </>
                )}

                {settingsTab === 'Notifications' && (
                  <>
                    <small>UPDATES & REMINDERS</small>
                    <h3>Notification preferences</h3>
                    <p className="settings-copy">
                      Choose which reminders you would like to see in a connected version of Starlight.
                    </p>
                    {[
                      ['Email updates', 'Occasional product and learning updates', emailUpdates, setEmailUpdates],
                      ['Weekly progress summary', 'A short recap of your learning activity', weeklySummary, setWeeklySummary],
                      ['Progress reminders', 'Gentle reminders to continue a journey stage', progressReminders, setProgressReminders]
                    ].map(([title, desc, val, setter]: any) => (
                      <div className="settings-toggle-row" key={title}>
                        <div><b>{title}</b><small>{desc}</small></div>
                        <button
                          className={val ? 'toggle on' : 'toggle'}
                          onClick={() => setter(!val)}
                          aria-label={`Toggle ${title}`}
                        >
                          <i />
                        </button>
                      </div>
                    ))}
                  </>
                )}

                {settingsTab === 'Privacy & account' && (
                  <>
                    <small>ACCOUNT CONTROLS</small>
                    <h3>Privacy & account</h3>
                    <p className="settings-copy">
                      Your Starlight account is connected. Password reset and
                      additional account-management controls are not configured in this version.
                    </p>
                    <div className="settings-security">
                      <LockKeyhole size={18} />
                      <div>
                        <b>Password & sign-in</b>
                        <small>Password reset is not available from this screen yet.</small>
                      </div>
                      <span>Sign-in connected</span>
                    </div>
                    <div className="settings-toggle-row">
                      <div>
                        <b>Show profile on shared activity</b>
                        <small>
                          Allow your display name to appear on shared learning activities.
                        </small>
                      </div>
                      <button
                        className={profileVisibility ? 'toggle on' : 'toggle'}
                        onClick={() => setProfileVisibility(!profileVisibility)}
                        aria-label="Toggle profile visibility"
                      >
                        <i />
                      </button>
                    </div>
                    <div className="settings-note">
                      <ShieldCheck size={16} />
                      Your registered account and career journey are stored in
                      the backend. These display and notification preferences
                      are currently saved on this device.
                    </div>
                  </>
                )}
              </section>
            </div>
          </section>
        )}

        {tab === 'Toolkit' && (
          <section className="content-panel">
            <small>YOUR LEARNING TOOLKIT</small>
            <h2>Small tools for big discoveries</h2>
            <div className="tile-grid">
              <article className="tile">
                <BookOpen /><b>Career glossary</b>
                <p>Understand words and ideas behind different careers.</p>
              </article>
              <article className="tile">
                <Target /><b>Skill builder</b>
                <p>Try activities to practise useful real-world skills.</p>
              </article>
              <article className="tile">
                <Award /><b>Decision guide</b>
                <p>Compare options thoughtfully, without pressure.</p>
              </article>
            </div>
          </section>
        )}

        {tab === 'AI Mentor' && (
          <section className="mentor-hub">
            <div className="mentor-hero">
              <div className="mentor-orbit">
                <NovaStarIcon size={54} /><span>✦</span>
              </div>
              <div className="mentor-hero-copy">
                <small>MEET NOVA · YOUR AI CAREER GUIDE</small>
                <h2>Big questions. Clearer next steps.</h2>
                <p>
                  Explore careers, subjects and skills with a guide that helps
                  you think — not choose for you.
                </p>
                <button className="mentor-button" onClick={() => setChat(true)}>
                  Chat with Nova <MessageCircle size={15} />
                </button>
              </div>
              <div className="mentor-hero-stamp">
                CURIOUS<br />MINDS<br /><b>WELCOME</b>
              </div>
            </div>

            <div className="mentor-hub-heading">
              <div>
                <small>TRY ASKING</small>
                <h3>Where would you like to begin?</h3>
              </div>
              <span>Choose a prompt to open the chat</span>
            </div>

            <div className="mentor-prompt-grid">
              <button onClick={() => startPrompt('What careers combine creativity and technology?')}>
                <span className="prompt-icon lavender"><Sparkles size={18} /></span>
                <b>Explore careers</b>
                <small>What careers combine creativity and technology?</small>
                <ArrowUpRight size={15} />
              </button>
              <button onClick={() => startPrompt('How do I choose subjects that keep my options open?')}>
                <span className="prompt-icon peach"><BookOpen size={18} /></span>
                <b>Choose subjects</b>
                <small>How do I choose subjects that keep my options open?</small>
                <ArrowUpRight size={15} />
              </button>
              <button onClick={() => startPrompt('What skills can I start building this month?')}>
                <span className="prompt-icon mint"><Target size={18} /></span>
                <b>Build skills</b>
                <small>What skills can I start building this month?</small>
                <ArrowUpRight size={15} />
              </button>
              <button onClick={() => startPrompt('Can you explain what a day in a data analyst’s job looks like?')}>
                <span className="prompt-icon gold"><BriefcaseBusiness size={18} /></span>
                <b>Real workdays</b>
                <small>What does a day in a career actually look like?</small>
                <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="mentor-trust-note">
              <ShieldCheck size={17} />
              <div>
                <b>Guidance, not pressure.</b>
                <p>
                  Use mentor conversations to explore possibilities. Check
                  important course, eligibility and admission details with
                  official institutions and trusted adults.
                </p>
              </div>
            </div>

            <div className="mentor-preview-note">
              <Sparkles size={15} />
              Nova can provide concise explanations, examples, and visual
              responses when the connected AI service supports them.
            </div>
          </section>
        )}
      </main>

      <NovaCompanion context="dashboard" onAction={() => setChat(true)} />

      <footer className="app-footer">
        <b>✦ starlight.</b>
        <span>Made for curious minds.</span>
        <span>Keep exploring, at your own pace.</span>
      </footer>

      <AnimatePresence>
        {chat && (
          <motion.div
            className="chat-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setChat(false)}
          >
            <motion.aside
              className="chat-drawer"
              initial={{ x: 420 }}
              animate={{ x: 0 }}
              exit={{ x: 420 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="drawer-head">
                <span className="bot-icon nova-drawer-icon">
                  <NovaStarIcon size={34} />
                </span>
                <div>
                  <b>Nova · Starlight Guide</b>
                  <small>✦ Your career exploration companion</small>
                </div>
                <button className="new-chat" onClick={resetChat}>
                  New chat
                </button>
                <button onClick={() => setChat(false)} aria-label="Close mentor">
                  <X />
                </button>
              </div>

              <div className="drawer-context">
                <Sparkles size={14} />
                Exploring for Class {level} · Nova is here to help
              </div>

              <div className="messages">
                {messages.map((m, i) => (
                  <div
                    className={`message-item ${
                      m.role === 'user' ? 'student-message' : 'assistant-message'
                    }`}
                    key={`${m.role}-${i}`}
                  >
                    <p className={m.role === 'user' ? 'student-msg' : 'bot-msg'}>
                      {m.content}
                    </p>

                    {/* Display generated or retrieved image if AI service returns image_url */}
                    {m.image_url && (
                      <div className="nova-visual nova-image-container">
                        <a
                          className="nova-image-open"
                          href={m.image_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Open Nova's visual in a new tab"
                        >
                          <img
                            className="nova-generated-image"
                            src={m.image_url}
                            alt="Educational visual generated by Nova. Select to open full size."
                            loading="lazy"
                          />
                        </a>
                        <small>✦ Nova's visual · Select to view full size</small>
                      </div>
                    )}

                    {m.image_error && (
                      <div className="nova-image-error" role="status">
                        {m.image_error}
                      </div>
                    )}

                    {/* Display flowchart returned by the AI service */}
                    {m.flowchart && (
                      <div className="nova-visual nova-flowchart">
                        <div className="nova-visual-heading">
                          <Sparkles size={14} />
                          {m.visual_type === 'flowchart'
                            ? 'FLOWCHART'
                            : 'VISUAL EXPLANATION'}
                        </div>
                        <pre>{m.flowchart}</pre>
                      </div>
                    )}

                    {m.sources && m.sources.length > 0 && (
                      <div className="message-sources">
                        <small>KNOWLEDGE SOURCES</small>
                        {m.sources.map(source => (
                          <a
                            key={source.url}
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {source.title}<ArrowUpRight size={11} />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {chatSending && (
                  <div className="message-item assistant-message">
                    <p className="bot-msg nova-typing">
                      <Sparkles size={14} /> Nova is thinking and preparing a visual if it will help...
                    </p>
                  </div>
                )}
              </div>

              <div className="quick-prompts">
                <small>QUICK START</small>
                <button onClick={() => setMessage('What does a journalist do in a typical day?')}>
                  A day in a career
                </button>
                <button onClick={() => setMessage('How can I explore careers after 10th?')}>
                  Explore after my class
                </button>
                <button onClick={() => setMessage('Explain this with a simple flowchart.')}>
                  Create a flowchart
                </button>
              </div>

              <div className="chat-input">
                <input
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  onKeyDown={e =>
                    e.key === 'Enter' &&
                    !e.shiftKey &&
                    (e.preventDefault(), void send())
                  }
                  placeholder="Ask about a career or subject..."
                  disabled={chatSending}
                />
                <button
                  onClick={() => void send()}
                  disabled={chatSending || !message.trim()}
                  aria-label="Send message"
                >
                  {chatSending ? (
                    <Sparkles className="chat-thinking" />
                  ) : (
                    <ArrowRight />
                  )}
                </button>
              </div>

              <small className="disclaimer">
                Nova uses Starlight's career knowledge base when the AI service
                is configured. Check current admissions information with
                official institutions.
              </small>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
