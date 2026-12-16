import { useState } from 'react'
import type { MainSection } from '../App'
import { AppHeader, PrimaryNav } from './AppChrome'

const asset = (name: string) => `/assets/${name}.svg`

const programs = [
  { title: 'Calm After Fajr', category: 'Mind', duration: '7 days', lessons: '5 sessions', icon: 'e98b5', tone: 'mint', description: 'Breathwork, dhikr and a grounded morning rhythm.' },
  { title: 'Restoring the Body’s Trust', category: 'Body', duration: '14 days', lessons: '9 sessions', icon: 'a5c7e', tone: 'gold', description: 'Sleep, nourishment and Sunnah-led physical care.' },
  { title: 'Closer Through Adhkar', category: 'Spirit', duration: '10 days', lessons: '7 sessions', icon: 'f2c8f', tone: 'green', description: 'Build a consistent remembrance practice with ease.' },
]

export default function Programs({ onNavigate }: { onNavigate: (destination: MainSection) => void }) {
  const [filter, setFilter] = useState('All')
  const [joined, setJoined] = useState<string[]>([])

  const visible = programs.filter((program) => filter === 'All' || program.category === filter)

  return (
    <div className="core-page">
      <AppHeader section="Programs" />
      <main className="core-main programs-main">
        <section className="programs-intro"><span>GUIDED GROWTH PATHWAYS</span><h1>Programs for steady healing</h1><p>Structured, faith-aligned journeys designed to fit gently into daily life.</p></section>
        <section className="featured-program">
          <div><span>FEATURED • 14 DAYS</span><h2>Restore Your Inner Balance</h2><p>A guided pathway combining calm, movement, reflection and remembrance.</p><div><small>8 short sessions</small><small>Daily practices</small></div></div>
          <button type="button" onClick={() => setJoined((current) => current.includes('Restore Your Inner Balance') ? current : [...current, 'Restore Your Inner Balance'])}>{joined.includes('Restore Your Inner Balance') ? 'Program Added' : 'Begin Program'}<img src={asset('b3843')} alt="" /></button>
        </section>
        <div className="program-filters">{['All', 'Mind', 'Body', 'Spirit'].map((item) => <button type="button" className={filter === item ? 'active' : ''} onClick={() => setFilter(item)} key={item}>{item}</button>)}</div>
        <section className="program-list">
          {visible.map((program) => {
            const isJoined = joined.includes(program.title)
            return (
              <article key={program.title}>
                <div className={`program-icon ${program.tone}`}><img src={asset(program.icon)} alt="" /></div>
                <div className="program-copy"><span>{program.category.toUpperCase()} PATH</span><h2>{program.title}</h2><p>{program.description}</p><div><small>{program.duration}</small><small>{program.lessons}</small></div></div>
                <button type="button" className={isJoined ? 'joined' : ''} onClick={() => setJoined((current) => isJoined ? current.filter((item) => item !== program.title) : [...current, program.title])}>{isJoined ? 'Added' : 'Add'}<img src={asset(isJoined ? 'e0f80' : '12237')} alt="" /></button>
              </article>
            )
          })}
        </section>
        <aside className="program-progress"><img src={asset('28573')} alt="" /><div><strong>{joined.length} programs in your path</strong><span>{joined.length ? 'Your next session is ready whenever you are.' : 'Choose one pathway to begin gently.'}</span></div></aside>
      </main>
      <PrimaryNav active="programs" onNavigate={onNavigate} />
    </div>
  )
}
