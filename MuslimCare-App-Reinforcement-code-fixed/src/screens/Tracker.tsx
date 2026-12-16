import { useState } from "react"
import type { MainSection } from "../App"
import { PrimaryNav } from "./AppChrome"
import "./tracker.css"

const asset = (name: string) => `/assets/${name}.svg`

type Filter = "All (3)" | "Physical" | "Spiritual" | "Archived / Completed"

const challengeCards = [
  {
    id: "physical",
    category: "Physical",
    categoryIcon: "d0581",
    categoryTone: "physical",
    intensity: "High Intensity",
    intensityIcon: "c8e15",
    intensityTone: "high",
    title: "Sleep Routine & Workload Decompression",
    date: "Started 14 Ramadan (3 days ago)",
    progressLabel: "Day 7 of 14",
    progressValue: "50% completed",
    progress: 50,
    progressTone: "green",
    habitIcon: "0ca61",
    habitText: "5/7 habits checked today",
    status: "Midway Milestone",
    primaryAction: "Log Today’s Action",
    primaryIcon: "3b906",
    reflections: "View 3 Linked Reflections",
  },
  {
    id: "spiritual",
    category: "Spiritual",
    categoryIcon: "8cd2a",
    categoryTone: "spiritual",
    intensity: "Medium",
    intensityIcon: "e167d",
    intensityTone: "medium",
    streak: "4 Days Streak",
    streakIcon: "57e91",
    title: "Overcoming Guilt & Finding Sakinah",
    date: "Started 10 Ramadan",
    progressLabel: "Consistency Rating",
    progressValue: "80% consistent",
    progress: 80,
    progressTone: "gold",
    habitIcon: "0b6a4",
    habitText: "Du’a & Istighfar cadence active",
    status: "On Track",
    reflections: "View 4 Linked Reflections",
  },
  {
    id: "completed",
    category: "Social",
    categoryIcon: "a9b7e",
    categoryTone: "social",
    intensity: "Low / Occasional",
    intensityIcon: "d94a5",
    intensityTone: "low",
    streak: "Completed",
    streakIcon: "a1715",
    title: "Patience During Workplace Conflicts",
    date: "Completed Yesterday • 7-day sprint finished",
    dateIcon: "b2b2c",
    progressLabel: "Sprint Outcome",
    progressValue: "100% finished",
    progress: 100,
    progressTone: "green",
    habitIcon: "baaa7",
    habitText: "Sabr intention manifested in 4 meetings",
    status: "Archived",
    retrospective: true,
  },
]

function ChallengeCard({
  card,
  onLogAction,
}: {
  card: typeof challengeCards[number]
  onLogAction?: () => void
}) {
  const [logged, setLogged] = useState(false)

  return (
    <article className="tracker-card">
      <div className="tracker-card-top">
        <div className="tracker-badges">
          <span className={`tracker-badge ${card.categoryTone}`}>
            <img src={asset(card.categoryIcon)} alt="" />
            {card.category}
          </span>
          <span className={`tracker-badge ${card.intensityTone}`}>
            <img src={asset(card.intensityIcon)} alt="" />
            {card.intensity}
          </span>
        </div>
        {card.streak ? (
          <span
            className={`tracker-badge ${
              card.id === "completed" ? "complete" : "streak"
            }`}
          >
            <img src={asset(card.streakIcon!)} alt="" />
            {card.streak}
          </span>
        ) : (
          <button
            type="button"
            className="tracker-more"
            aria-label="Challenge options"
          >
            <img src={asset("2072c")} alt="" />
          </button>
        )}
      </div>

      <div className="tracker-card-heading">
        <h3>{card.title}</h3>
        <p>
          <img src={asset(card.dateIcon ?? "e3718")} alt="" />
          {card.date}
        </p>
      </div>

      <div className="progress-panel">
        <div className="progress-title">
          <span>{card.progressLabel}</span>
          <strong>{card.progressValue}</strong>
        </div>
        <div className="progress-track">
          <i
            className={card.progressTone}
            style={{ width: `${card.progress}%` }}
          />
        </div>
        <div className="progress-meta">
          <span>
            <img src={asset(card.habitIcon)} alt="" />
            {card.habitText}
          </span>
          <strong>{card.status}</strong>
        </div>
      </div>

      <div className="tracker-card-actions">
        {card.primaryAction && (
          <button
            type="button"
            className={`log-action ${logged ? "logged" : ""}`}
            onClick={() => {
              if (onLogAction) onLogAction()
              else setLogged((value) => !value)
            }}
          >
            <img src={asset(card.primaryIcon!)} alt="" />
            {logged ? "Action Logged Today" : card.primaryAction}
          </button>
        )}
        <button
          type="button"
          className={
            card.retrospective ? "retrospective-action" : "reflection-action"
          }
        >
          <img src={asset(card.retrospective ? "f3cec" : "0fbc8")} alt="" />
          {card.retrospective ? "Review Retrospective" : card.reflections}
        </button>
      </div>
    </article>
  )
}

export default function Tracker({
  onStartNew,
  onLogAction,
  onNavigate,
}: {
  onStartNew: () => void
  onLogAction: () => void
  onNavigate: (destination: MainSection) => void
}) {
  const [filter, setFilter] = useState<Filter>("All (3)")
  const [showNotice, setShowNotice] = useState(false)

  const visibleCards = challengeCards.filter((card) => {
    if (filter === "All (3)") return true
    if (filter === "Archived / Completed") return card.id === "completed"
    return card.category === filter
  })

  return (
    <div className="tracker-app">
      <header className="tracker-header">
        <div className="tracker-brand">
          <span className="tracker-brand-mark">
            <img src={asset("cde31")} alt="" />
          </span>
          <span>
            <small>MUSLIMCARE</small>
            <strong>Challenges</strong>
          </span>
        </div>
        <div className="tracker-header-actions">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => setShowNotice((value) => !value)}
          >
            <img src={asset("4980d")} alt="" />
          </button>
          <button
            type="button"
            className="tracker-profile"
            aria-label="Open profile"
          >
            <img src={asset("59e02")} alt="" />
          </button>
          {showNotice && (
            <div className="tracker-notice">You’re all caught up.</div>
          )}
        </div>
      </header>

      <main className="tracker-main">
        <section className="tracker-intro">
          <div>
            <img src={asset("f501e")} alt="" />
            Spiritual Growth Journey
          </div>
          <h1>
            My Active Challenges &amp;
            <br />
            Tracker
          </h1>
          <p>
            Review your journey, habit milestones, and linked spiritual
            reflections.
          </p>
        </section>

        <section className="tracker-stats">
          <div>
            <span className="green">
              <img src={asset("2aba2")} alt="" />
            </span>
            <strong>3 Active</strong>
            <small>Challenges</small>
          </div>
          <div>
            <span className="gold">
              <img src={asset("28573")} alt="" />
            </span>
            <strong>12 Days</strong>
            <small>Sustained</small>
          </div>
          <div>
            <span className="mint">
              <img src={asset("865f1")} alt="" />
            </span>
            <strong>8 Logged</strong>
            <small>Reflections</small>
          </div>
        </section>

        <section className="momentum-card">
          <span className="sun-icon">
            <img src={asset("3229d")} alt="" />
          </span>
          <div>
            <strong>Tahajjud &amp; Fajr Momentum</strong>
            <p>Next checkpoint at Asr prayer</p>
          </div>
          <span className="time-pill">
            <img src={asset("f6ecb")} alt="" />
            2h 15m
          </span>
        </section>

        <div
          className="tracker-filters"
          role="tablist"
          aria-label="Challenge filters"
        >
          {([
            "All (3)",
            "Physical",
            "Spiritual",
            "Archived / Completed",
          ] as Filter[]).map((item) => (
            <button
              type="button"
              role="tab"
              aria-selected={filter === item}
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
              key={item}
            >
              {item}
            </button>
          ))}
        </div>

        <section className="tracker-card-list" aria-live="polite">
          {visibleCards.map((card) => (
            <ChallengeCard
              card={card}
              onLogAction={card.id === "physical" ? onLogAction : undefined}
              key={card.id}
            />
          ))}
        </section>

        <button type="button" className="start-new-button" onClick={onStartNew}>
          <img src={asset("a9910")} alt="" />+ Start a New Challenge
        </button>
      </main>

      <PrimaryNav active="tracker" onNavigate={onNavigate} />
    </div>
  )
}
