import { useState } from 'react'
import type { MainSection } from '../App'
import { AppHeader, PrimaryNav } from './AppChrome'

const asset = (name: string) => `/assets/${name}.svg`

const categories = [
  { id: 'Physical', icon: 'a5c7e', score: 54, tone: 'gold', description: 'Energy, sleep and nourishment' },
  { id: 'Mind', icon: 'b58df', score: 43, tone: 'mint', description: 'Clarity, calm and emotions' },
  { id: 'Social', icon: '927e8', score: 42, tone: 'amber', description: 'Relationships and belonging' },
  { id: 'Spiritual', icon: 'f2c8f', score: 42, tone: 'green', description: 'Faith, sincerity and inner peace' },
]

export default function Assess({ name, onNavigate, onOpenCategories }: { name: string; onNavigate: (destination: MainSection) => void; onOpenCategories: () => void }) {
  const [category, setCategory] = useState('Spiritual')
  const [rating, setRating] = useState(3)
  const [result, setResult] = useState(false)

  return (
    <div className="core-page">
      <AppHeader section="Assessment" profileName={name} />
      <main className="core-main assess-main">
        <section className="assess-intro"><span>WHOLE-PERSON CHECK-IN</span><h1>How are you, really?</h1><p>Pause with honesty. Your responses shape gentle, faith-aligned next steps.</p></section>
        <section className="assessment-summary">
          <div><img src={asset('5fb45')} alt="" /><span><strong>Overall Harmony</strong><small>Last check-in • 3 days ago</small></span></div>
          <strong>45<small>%</small></strong>
        </section>
        <section className="core-section">
          <div className="core-section-heading"><div><span className="core-dot" /><h2>Choose an area</h2></div><small>Tap to focus</small></div>
          <div className="assessment-categories">
            {categories.map((item) => (
              <button type="button" className={category === item.id ? `active ${item.tone}` : item.tone} onClick={() => {
                setCategory(item.id)
                setResult(false)
              }} key={item.id}>
                <span><img src={asset(item.icon)} alt="" /></span><div><strong>{item.id}</strong><small>{item.description}</small></div><em>{item.score}</em>
              </button>
            ))}
          </div>
        </section>
        <section className="quick-check-card">
          <span>QUICK CHECK-IN • {category.toUpperCase()}</span>
          <h2>How supported does this area feel today?</h2>
          <div className="rating-row">{[1, 2, 3, 4, 5].map((value) => <button type="button" className={rating === value ? 'active' : ''} onClick={() => {
            setRating(value)
            setResult(false)
          }} key={value}><strong>{value}</strong><small>{['Heavy', 'Strained', 'Mixed', 'Steady', 'Ease'][value - 1]}</small></button>)}</div>
          <button type="button" className="assessment-cta" onClick={() => setResult(true)}>See My Guidance<img src={asset('b3843')} alt="" /></button>
          {result && <div className="assessment-result"><img src={asset('9bdd3')} alt="" /><p><strong>{rating < 3 ? 'This area needs gentle attention.' : rating === 3 ? 'A small daily reset can restore balance.' : 'Your rhythm is feeling supported.'}</strong><span>We recommend a focused {category.toLowerCase()} pathway for today.</span></p></div>}
        </section>
        <button type="button" className="browse-assessments" onClick={onOpenCategories}>Browse all challenge categories<img src={asset('320db')} alt="" /></button>
      </main>
      <PrimaryNav active="assess" onNavigate={onNavigate} />
    </div>
  )
}
