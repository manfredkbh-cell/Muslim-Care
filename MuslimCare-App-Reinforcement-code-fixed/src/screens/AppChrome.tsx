import { useState } from 'react'
import type { MainSection } from '../App'
import './core-pages.css'

const asset = (name: string, extension = 'svg') => `/assets/${name}.${extension}`

const navItems: { label: string; screen: MainSection; icon: string }[] = [
  { label: 'Home', screen: 'home', icon: '5e84e' },
  { label: 'Assess', screen: 'assess', icon: '2cd2c' },
  { label: 'Challenges', screen: 'tracker', icon: '53d08' },
  { label: 'Journal', screen: 'journal', icon: 'ae080' },
  { label: 'Programs', screen: 'programs', icon: '1d7ad' },
]

export function AppHeader({ section, profileName }: { section: string; profileName?: string }) {
  const [notice, setNotice] = useState(false)

  return (
    <header className="core-header">
      <div className="core-brand">
        <img src={asset('a349e', 'png')} alt="" />
        <div><span><strong>MuslimCare</strong><i />{section}</span><small><img src={asset('434ed')} alt="" />London, UK • Shafi'i</small></div>
      </div>
      <div className="core-header-actions">
        <button type="button" aria-label="Notifications" onClick={() => setNotice((value) => !value)}><img src={asset('4980d')} alt="" /><i /></button>
        <button type="button" className="core-avatar" aria-label="Open profile">
          <img src={asset('59e02')} alt={`${profileName || 'MuslimCare'} profile`} />
        </button>
        {notice && <div className="core-notice">You have one reflection reminder for this evening.</div>}
      </div>
    </header>
  )
}

export function PrimaryNav({ active, onNavigate }: { active: MainSection; onNavigate: (destination: MainSection) => void }) {
  return (
    <div className="core-nav-wrap">
      <nav className="core-nav" aria-label="Primary navigation">
        {navItems.map((item) => (
          <button type="button" className={active === item.screen ? 'active' : ''} onClick={() => onNavigate(item.screen)} key={item.screen}>
            <span><img src={asset(item.icon)} alt="" /></span><small>{item.label}</small><i />
          </button>
        ))}
      </nav>
    </div>
  )
}
