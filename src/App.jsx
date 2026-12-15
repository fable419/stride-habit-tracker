import { useEffect, useMemo, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'stride-habit-data'

const iconPaths = {
  grid: 'M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h7v7h-7v-7Z',
  target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-4a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm0-4a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  chart: 'M4 20V10m5 10V4m6 16v-7m5 7V7',
  settings: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7.4-3.5a7.7 7.7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1a8 8 0 0 0-1.7-1L14.8 3h-5l-.4 3.1a8 8 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.5a7.7 7.7 0 0 0-.1 2l-2 1.5 2 3.4 2.4-1a8 8 0 0 0 1.7 1l.4 3.1h5l.4-3.1a8 8 0 0 0 1.7-1l2.4 1 2-3.4-2-1.5Z',
  plus: 'M12 5v14M5 12h14',
  check: 'm5 12 4 4L19 6',
  calendar: 'M4 5h16v15H4V5Zm0 5h16M8 3v4m8-4v4',
  flame: 'M12.5 22c4.1-.2 7.5-3.4 7.5-7.7 0-3.2-1.8-6.2-5.2-8.8.2 2.7-1.2 4.3-2.5 5.2.1-4.4-2.3-7.1-4.3-8.7.4 4-4 6.8-4 12.3C4 18.6 7.5 22 12.5 22Zm-.5-3.5c-1.8 0-3-1.2-3-2.8 0-1.7 1.1-3 2.5-4.2.1 1.7.8 2.6 1.7 3.2.4-.7.8-1.5.8-2.5 1.3 1.1 2 2.3 2 3.5 0 1.6-1.3 2.8-3 2.8H12Z',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 20h4',
  chevron: 'm9 18 6-6-6-6',
  close: 'M6 6l12 12M18 6 6 18',
}

function Icon({ name, size = 20, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={iconPaths[name]} fill={name === 'chart' || name === 'plus' || name === 'check' || name === 'calendar' || name === 'chevron' || name === 'close' || name === 'bell' ? 'none' : 'currentColor'} stroke={name === 'chart' || name === 'plus' || name === 'check' || name === 'calendar' || name === 'chevron' || name === 'close' || name === 'bell' ? 'currentColor' : 'none'} strokeWidth={name === 'chart' || name === 'plus' || name === 'check' || name === 'calendar' || name === 'chevron' || name === 'close' || name === 'bell' ? 1.8 : 0} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function shiftDate(date, amount) {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

function getInitialHabits(baseDate = new Date()) {
  const today = dateKey(baseDate)
  const yesterday = dateKey(shiftDate(baseDate, -1))
  return [
    { id: 1, name: 'Morning workout', category: 'Health', color: '#7c5ce7', icon: 'workout', completed: [today, yesterday], target: 30 },
    { id: 2, name: 'Read 20 pages', category: 'Learning', color: '#ef9c67', icon: 'book', completed: [today], target: 20 },
    { id: 3, name: 'Plan tomorrow', category: 'Productivity', color: '#56a89c', icon: 'plan', completed: [today, yesterday, dateKey(shiftDate(baseDate, -2))], target: 10 },
  ]
}

function getSavedState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

function App() {
  const [todayDate] = useState(() => new Date())
  const saved = useMemo(() => getSavedState(), [])
  const [habits, setHabits] = useState(saved?.habits || getInitialHabits(todayDate))
  const [profileName, setProfileName] = useState(saved?.profileName || 'Alex')
  const [activeView, setActiveView] = useState('Overview')
  const [showAdd, setShowAdd] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [form, setForm] = useState({ name: '', category: 'Personal', target: 20, color: '#7c5ce7' })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ habits, profileName }))
  }, [habits, profileName])

  const today = dateKey()
  const completedToday = habits.filter((habit) => habit.completed.includes(today)).length
  const completionRate = habits.length ? Math.round((completedToday / habits.length) * 100) : 0

  function streakFor(habit) {
    let streak = 0
    let cursor = new Date(todayDate)
    if (!habit.completed.includes(dateKey(cursor))) cursor = shiftDate(cursor, -1)
    while (habit.completed.includes(dateKey(cursor))) {
      streak += 1
      cursor = shiftDate(cursor, -1)
    }
    return streak
  }

  function toggleHabit(id) {
    setHabits((current) =>
      current.map((habit) => {
        if (habit.id !== id) return habit
        const completed = habit.completed.includes(today)
          ? habit.completed.filter((day) => day !== today)
          : [...habit.completed, today]
        return { ...habit, completed }
      }),
    )
  }

  function addHabit(event) {
    event.preventDefault()
    if (!form.name.trim()) return
    setHabits((current) => [
      ...current,
      {
        id: Date.now(),
        name: form.name.trim(),
        category: form.category,
        color: form.color,
        icon: 'habit',
        completed: [],
        target: Number(form.target),
      },
    ])
    setForm({ name: '', category: 'Personal', target: 20, color: '#7c5ce7' })
    setShowAdd(false)
  }

  const days = Array.from({ length: 7 }, (_, index) => shiftDate(todayDate, index - 6))
  const navItems = [
    ['Overview', 'grid'],
    ['My habits', 'target'],
    ['Progress', 'chart'],
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><span /></span>
          <span>stride</span>
        </div>

        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map(([label, icon]) => (
            <button key={label} className={activeView === label ? 'nav-item active' : 'nav-item'} onClick={() => setActiveView(label)}>
              <Icon name={icon} size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item" onClick={() => setShowProfile(true)}>
            <Icon name="settings" size={18} />
            <span>Settings</span>
          </button>
          <button className="profile" onClick={() => setShowProfile(true)}>
            <span className="avatar">{profileName.charAt(0).toUpperCase()}</span>
            <span className="profile-copy">
              <strong>{profileName}</strong>
              <small>Free plan</small>
            </span>
            <Icon name="chevron" size={16} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">{todayDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            <h1>{activeView === 'Overview' ? `Good morning, ${profileName}` : activeView}</h1>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Notifications"><Icon name="bell" size={19} /></button>
            <button className="primary-button" onClick={() => setShowAdd(true)}>
              <Icon name="plus" size={18} />
              <span>Add habit</span>
            </button>
          </div>
        </header>

        {activeView === 'Overview' && (
          <>
            <section className="stats-grid" aria-label="Progress summary">
              <article className="stat-card">
                <div className="stat-icon purple"><Icon name="check" size={18} /></div>
                <div>
                  <p>Daily progress</p>
                  <strong>{completedToday}<span>/{habits.length}</span></strong>
                </div>
                <div className="mini-ring" style={{ '--progress': `${completionRate * 3.6}deg` }}>
                  <span>{completionRate}%</span>
                </div>
              </article>
              <article className="stat-card">
                <div className="stat-icon orange"><Icon name="flame" size={19} /></div>
                <div>
                  <p>Best streak</p>
                  <strong>{Math.max(0, ...habits.map(streakFor))}<span> days</span></strong>
                </div>
              </article>
              <article className="stat-card">
                <div className="stat-icon green"><Icon name="chart" size={18} /></div>
                <div>
                  <p>Discipline</p>
                  <strong>{completionRate}<span>/100</span></strong>
                </div>
              </article>
            </section>

            <section className="section-heading">
              <div>
                <h2>Today&apos;s habits</h2>
                <p>{completedToday === habits.length && habits.length ? 'Everything complete. Strong work.' : `${habits.length - completedToday} habit${habits.length - completedToday === 1 ? '' : 's'} left today`}</p>
              </div>
              <button className="text-button" onClick={() => setActiveView('My habits')}>View all <Icon name="chevron" size={15} /></button>
            </section>

            <section className="habit-list">
              {habits.length === 0 ? (
                <button className="empty-state" onClick={() => setShowAdd(true)}>
                  <span className="empty-icon"><Icon name="plus" size={22} /></span>
                  <strong>Add your first habit</strong>
                  <small>Small actions create lasting change.</small>
                </button>
              ) : habits.map((habit) => {
                const done = habit.completed.includes(today)
                const streak = streakFor(habit)
                return (
                  <article className={done ? 'habit-card completed' : 'habit-card'} key={habit.id}>
                    <button className="check-button" onClick={() => toggleHabit(habit.id)} aria-label={`${done ? 'Mark incomplete' : 'Complete'} ${habit.name}`}>
                      {done && <Icon name="check" size={18} />}
                    </button>
                    <div className="habit-accent" style={{ background: habit.color }} />
                    <div className="habit-main">
                      <h3>{habit.name}</h3>
                      <p>{habit.category} <span>•</span> {habit.target} min goal</p>
                    </div>
                    <div className="streak">
                      <Icon name="flame" size={16} />
                      <strong>{streak}</strong>
                      <span>day streak</span>
                    </div>
                    <button className="card-menu" aria-label={`Options for ${habit.name}`}>•••</button>
                  </article>
                )
              })}
            </section>

            <section className="week-card">
              <div className="week-heading">
                <div>
                  <h2>This week</h2>
                  <p>Consistency at a glance</p>
                </div>
                <strong>{completedToday * 7 + 18}% <span>from last week</span></strong>
              </div>
              <div className="week-chart">
                {days.map((day) => {
                  const key = dateKey(day)
                  const count = habits.filter((habit) => habit.completed.includes(key)).length
                  const percent = habits.length ? (count / habits.length) * 100 : 0
                  return (
                    <div className="chart-day" key={key}>
                      <div className="bar-track"><span style={{ height: `${Math.max(percent, 8)}%` }} /></div>
                      <small>{day.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2)}</small>
                    </div>
                  )
                })}
              </div>
            </section>
          </>
        )}

        {activeView !== 'Overview' && (
          <section className="other-view">
            <div className="section-heading">
              <div>
                <h2>{activeView === 'My habits' ? 'All habits' : 'Your progress'}</h2>
                <p>{habits.length} active habits</p>
              </div>
              <button className="primary-button" onClick={() => setShowAdd(true)}><Icon name="plus" size={18} /> Add habit</button>
            </div>
            {activeView === 'My habits' ? (
              <div className="habit-list">
                {habits.map((habit) => (
                  <article className="habit-card" key={habit.id}>
                    <div className="habit-accent" style={{ background: habit.color }} />
                    <div className="habit-main"><h3>{habit.name}</h3><p>{habit.category} • {habit.target} min goal</p></div>
                    <button className="text-button" onClick={() => setHabits((current) => current.filter((item) => item.id !== habit.id))}>Remove</button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="progress-placeholder">
                <Icon name="chart" size={32} />
                <h2>{completionRate}% complete today</h2>
                <p>Keep showing up. Your consistency is already improving.</p>
              </div>
            )}
          </section>
        )}
      </main>

      {showAdd && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setShowAdd(false)}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="add-title">
            <div className="modal-heading">
              <div><p className="eyebrow">New goal</p><h2 id="add-title">Create a habit</h2></div>
              <button className="icon-button" onClick={() => setShowAdd(false)} aria-label="Close"><Icon name="close" size={18} /></button>
            </div>
            <form onSubmit={addHabit}>
              <label>Habit name<input autoFocus value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Practice piano" /></label>
              <div className="form-row">
                <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>Personal</option><option>Health</option><option>Learning</option><option>Productivity</option></select></label>
                <label>Daily goal (min)<input type="number" min="1" value={form.target} onChange={(event) => setForm({ ...form, target: event.target.value })} /></label>
              </div>
              <fieldset>
                <legend>Color</legend>
                <div className="color-options">
                  {['#7c5ce7', '#ef9c67', '#56a89c', '#5b8def', '#dd6b72'].map((color) => (
                    <button type="button" key={color} aria-label={`Choose ${color}`} className={form.color === color ? 'color-dot selected' : 'color-dot'} style={{ background: color }} onClick={() => setForm({ ...form, color })} />
                  ))}
                </div>
              </fieldset>
              <button className="primary-button submit-button" type="submit">Create habit</button>
            </form>
          </section>
        </div>
      )}

      {showProfile && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setShowProfile(false)}>
          <section className="modal small-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title">
            <div className="modal-heading"><div><p className="eyebrow">Settings</p><h2 id="profile-title">Your profile</h2></div><button className="icon-button" onClick={() => setShowProfile(false)} aria-label="Close"><Icon name="close" size={18} /></button></div>
            <label>Display name<input value={profileName} onChange={(event) => setProfileName(event.target.value)} /></label>
            <button className="primary-button submit-button" onClick={() => setShowProfile(false)}>Save changes</button>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
