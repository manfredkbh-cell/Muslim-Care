import { useEffect, useState } from 'react'
import type { MainSection } from '../App'
import { loadStickerProgress, type StickerProgress } from '../lib/journalRewards'
import { AppHeader, PrimaryNav } from './AppChrome'

const asset = (name: string) => `/assets/${name}.svg`

export default function Home({
  name,
  onNavigate,
  onOpenGrowthTree,
}: {
  name: string
  onNavigate: (destination: MainSection) => void
  onOpenGrowthTree: () => void
}) {
  const [checkedIn, setCheckedIn] = useState(false)
  const [selectedRhythm, setSelectedRhythm] = useState('Fajr reflection')
  const [journalProgress, setJournalProgress] = useState<StickerProgress | null>(null)
  const [journalProgressError, setJournalProgressError] = useState('')

  useEffect(() => {
    void loadStickerProgress()
      .then(setJournalProgress)
      .catch(() => setJournalProgressError('Journal progress could not be loaded. Please try again later.'))
  }, [])

  return (
    <div className="core-page">
      <AppHeader section="Home" profileName={name} />
      <main className="core-main home-main">
        <section className="home-welcome">
          <span>FRIDAY • 18 SHAWWAL</span>
          <h1>Assalamu alaikum, {name}</h1>
          <p>MuslimCare helps you nurture emotional, physical, social, and spiritual well-being—one gentle step at a time.</p>
        </section>

        <section className="home-balance-card">
          <div><span>YOUR WELL-BEING TODAY</span><h2>{checkedIn ? 'Check-in complete' : 'A balanced beginning'}</h2><p>{checkedIn ? 'Your daily insights are ready.' : 'Take one minute to notice what needs care.'}</p></div>
          <button type="button" onClick={() => setCheckedIn((value) => !value)}><strong>{checkedIn ? '82' : '78'}</strong><small>/100</small><span>{checkedIn ? 'Updated' : 'Check in'}</span></button>
        </section>

        <section className="core-section home-growth-section" aria-labelledby="home-growth-title">
          <div className="core-section-heading"><div><span className="core-dot gold-dot" /><h2 id="home-growth-title">Your daily growth</h2></div><small>Small steps add up</small></div>
          <div className="home-growth-card">
            {journalProgressError ? (
              <p className="home-growth-error" role="alert">{journalProgressError}</p>
            ) : journalProgress ? (
              <>
                <div className="home-growth-stats">
                  <span><strong>{journalProgress.todayEntries}<small>/3</small></strong><small>Reflections today</small></span>
                  <span><strong>{journalProgress.totalEntries}</strong><small>Total reflections</small></span>
                </div>
                <div className="home-growth-track" role="progressbar" aria-label="Daily reflection progress" aria-valuemin={0} aria-valuemax={3} aria-valuenow={Math.min(journalProgress.todayEntries, 3)}>
                  <i style={{ width: `${Math.min((journalProgress.todayEntries / 3) * 100, 100)}%` }} />
                </div>
              </>
            ) : (
              <p className="home-growth-loading" role="status">Loading your reflection progress…</p>
            )}
            <div className="home-growth-links">
              <button type="button" onClick={() => onNavigate('journal')}>Journal progress <span aria-hidden="true">→</span></button>
              <button type="button" onClick={onOpenGrowthTree}>Growth Tree <span aria-hidden="true">→</span></button>
            </div>
          </div>
        </section>

        <section className="core-section">
          <div className="core-section-heading"><div><span className="core-dot" /><h2>Quick Actions</h2></div><small>Choose your next gentle step</small></div>
          <div className="quick-actions">
            <button type="button" onClick={() => onNavigate('assess')}><span className="mint"><img src={asset('5fb45')} alt="" /></span><strong>Daily Check-in</strong><small>Assess your needs</small></button>
            <button type="button" onClick={() => onNavigate('tracker')}><span className="gold"><img src={asset('47c7e')} alt="" /></span><strong>Challenges</strong><small>Continue momentum</small></button>
            <button type="button" onClick={() => onNavigate('journal')}><span className="green"><img src={asset('ae080')} alt="" /></span><strong>Write Journal</strong><small>Reflect with care</small></button>
            <button type="button" onClick={() => onNavigate('programs')}><span className="soft"><img src={asset('1d7ad')} alt="" /></span><strong>Programs</strong><small>Follow a pathway</small></button>
          </div>
        </section>

        <section className="core-section">
          <div className="core-section-heading"><div><span className="core-dot gold-dot" /><h2>Today’s Rhythm</h2></div><small>3 meaningful touchpoints</small></div>
          <div className="rhythm-list">
            {[
              ['Fajr reflection', '8 minutes • Completed', '8685a'],
              ['Active challenges', '2 actions waiting', '47c7e'],
              ['Evening journal', 'Prompt ready after Maghrib', '84a55'],
            ].map(([title, detail, icon]) => (
              <button type="button" className={selectedRhythm === title ? 'active' : ''} onClick={() => setSelectedRhythm(title)} key={title}>
                <span><img src={asset(icon)} alt="" /></span><span><strong>{title}</strong><small>{detail}</small></span><img src={asset('320db')} alt="" />
              </button>
            ))}
          </div>
        </section>

        <aside className="home-verse"><img src={asset('1184c')} alt="" /><div><span>QURANIC ANCHOR</span><blockquote>“Indeed, with hardship comes ease.”</blockquote><small>Surah Ash-Sharh • 94:6</small></div></aside>
      </main>
      <PrimaryNav active="home" onNavigate={onNavigate} />
    </div>
  )
}
