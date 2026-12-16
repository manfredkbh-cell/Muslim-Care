import { useState } from 'react'

const asset = (name: string, extension = 'svg') => `/assets/${name}.${extension}`

const initialChallenges = [
  { id: 'sleep', label: 'Sleep disruption & waking tired', icon: '9e5ce', selected: true },
  { id: 'workload', label: 'Heavy mental & physical workload', icon: '3b79a', selected: true },
  { id: 'hydration', label: 'Poor hydration & irregular nutrition', icon: '51a0d', selected: false },
  { id: 'headaches', label: 'Physical exhaustion & tension headaches', icon: '9faa4', selected: false },
  { id: 'fatigue', label: 'Sedentary fatigue', icon: '792b9', selected: false },
]

const intensityOptions = [
  { value: 'Low', description: 'Occasional' },
  { value: 'Medium', description: 'Few times / wk' },
  { value: 'High', description: 'Daily burden' },
]

export default function ChallengeDetails({ onBack, onStart }: { onBack: () => void; onStart: () => void }) {
  const [selected, setSelected] = useState(() => new Set(['sleep', 'workload']))
  const [customConcern, setCustomConcern] = useState('')
  const [customChallenges, setCustomChallenges] = useState<string[]>([])
  const [intensity, setIntensity] = useState('Medium')
  const [message, setMessage] = useState('')

  const toggleChallenge = (id: string) => {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const addConcern = () => {
    const concern = customConcern.trim()
    if (!concern) return
    setCustomChallenges((current) => [...current, concern])
    setCustomConcern('')
  }

  const startChallenge = () => {
    onStart()
  }

  return (
    <div className="challenge-app">
      <header className="challenge-header">
        <div className="header-left">
          <button type="button" className="icon-button back-button" aria-label="Go back" onClick={onBack}>
            <img src={asset('e6a09')} alt="" />
          </button>
          <h1>Challenge Details</h1>
        </div>
        <div className="header-right">
          <button type="button" className="icon-button options-button" aria-label="More options" onClick={() => setMessage('More challenge options will appear here.')}>
            <img src={asset('2c580')} alt="" />
          </button>
          <button type="button" className="profile-button" aria-label="Open profile">
            <img src={asset('59e02')} alt="" />
          </button>
        </div>
      </header>

      <main className="challenge-main">
        <section className="challenge-intro">
          <div className="focus-label">
            <img src={asset('7d29a')} alt="" />
            PHYSICAL WELL-BEING FOCUS
          </div>
          <div className="intro-title-row">
            <h2>Tailor Your Challenge</h2>
            <span className="physical-pill">
              <img src={asset('081c2')} alt="" />
              Physical Well-being
            </span>
          </div>
          <p>Define what you are navigating today so we can structure mindful healing and daily steps.</p>
        </section>

        <section className="alignment-card">
          <img className="alignment-background" src={asset('c9cc5', 'png')} alt="" />
          <div className="alignment-overlay">
            <img className="leaf-icon" src={asset('462ec')} alt="" />
            <div>
              <h3>Holistic Alignment</h3>
              <p>Every physical remedy begins with sincere presence<br />and steady pacing.</p>
            </div>
          </div>
        </section>

        <section className="selection-section">
          <div className="section-title-row">
            <h3>Select specific challenges you're<br />experiencing:</h3>
            <span className="selected-count"><strong>{selected.size + customChallenges.length}</strong> selected</span>
          </div>

          <div className="challenge-options">
            {initialChallenges.map((challenge) => {
              const isSelected = selected.has(challenge.id)
              return (
                <button
                  type="button"
                  className={`challenge-option ${isSelected ? 'selected' : ''}`}
                  key={challenge.id}
                  onClick={() => toggleChallenge(challenge.id)}
                  aria-pressed={isSelected}
                >
                  <span className="option-content">
                    <span className="checkbox">
                      <img src={asset(isSelected ? 'e0f80' : '14621')} alt="" />
                    </span>
                    <span>{challenge.label}</span>
                  </span>
                  <img className="challenge-type-icon" src={asset(challenge.icon)} alt="" />
                </button>
              )
            })}

            {customChallenges.map((challenge, index) => (
              <button
                type="button"
                className="challenge-option selected"
                key={`${challenge}-${index}`}
                onClick={() => setCustomChallenges((current) => current.filter((_, itemIndex) => itemIndex !== index))}
              >
                <span className="option-content">
                  <span className="checkbox"><img src={asset('e0f80')} alt="" /></span>
                  <span>{challenge}</span>
                </span>
                <img className="challenge-type-icon" src={asset('4628c')} alt="" />
              </button>
            ))}
          </div>

          <div className="custom-concern">
            <img src={asset('4628c')} alt="" />
            <input
              value={customConcern}
              onChange={(event) => setCustomConcern(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') addConcern()
              }}
              aria-label="Custom concern"
              placeholder="Type custom concern (e.g. Back pain during sujood)..."
            />
            <button type="button" onClick={addConcern}>
              <img src={asset('12237')} alt="" />
              Add
            </button>
          </div>
        </section>

        <section className="frequency-section">
          <div className="frequency-heading">
            <h3>How frequently does this affect you?</h3>
            <button type="button" aria-label="Frequency help" onClick={() => setMessage('Choose the level that best reflects your current daily experience.')}>
              <img src={asset('d2967')} alt="" />
            </button>
          </div>

          <div className="intensity-selector" role="radiogroup" aria-label="Challenge intensity">
            {intensityOptions.map((option) => (
              <button
                type="button"
                role="radio"
                aria-checked={intensity === option.value}
                className={intensity === option.value ? 'active' : ''}
                key={option.value}
                onClick={() => setIntensity(option.value)}
              >
                <strong>{option.value}</strong>
                <span>{option.description}</span>
              </button>
            ))}
          </div>

          <div className="intensity-note">
            <span className="sparkle-icon"><img src={asset('9bdd3')} alt="" /></span>
            <p>
              Currently chosen: <strong>{intensity} intensity</strong>. We'll suggest<br />
              gentle, consistent daily micro-habits and duas.
            </p>
          </div>
        </section>

        <aside className="intention-card">
          <img src={asset('cb55b')} alt="" />
          <div>
            <span>NIYYAH (INTENTION)</span>
            <blockquote>“I intend to care for the body Allah entrusted to<br />me.”</blockquote>
          </div>
        </aside>

        <section className="challenge-actions">
          <button type="button" className="start-button" onClick={startChallenge}>
            Start Challenge &amp; Log Reflection
            <img src={asset('b3843')} alt="" />
          </button>
          <button type="button" className="draft-button" onClick={() => setMessage('Challenge saved as a draft.')}>
            <img src={asset('b5c10')} alt="" />
            Save as draft
          </button>
          {message && <p className="action-message" role="status">{message}</p>}
        </section>
      </main>
    </div>
  )
}
