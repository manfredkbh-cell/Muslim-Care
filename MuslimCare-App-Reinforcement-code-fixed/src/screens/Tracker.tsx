import { useEffect, useState } from "react"
import type { MainSection } from "../App"
import { PrimaryNav } from "./AppChrome"
import "./tracker.css"

const asset = (name: string) => `/assets/${name}.svg`

type Filter = "All (3)" | "Physical" | "Spiritual" | "Archived / Completed"
type ChallengeProgress = {
  progress: number
  loggedOn: string | null
  streakDays: number
  loggedActions: { date: string; statement: string }[]
  restarted: boolean
}
type ChallengeProgressMap = Record<string, ChallengeProgress>

const progressStorageKey = "muslimcare-challenge-progress-v2"
const createEmptyProgress = (restarted: boolean): ChallengeProgressMap => ({
  physical: {
    progress: 0,
    loggedOn: null,
    streakDays: 0,
    loggedActions: [],
    restarted,
  },
  spiritual: {
    progress: 0,
    loggedOn: null,
    streakDays: 0,
    loggedActions: [],
    restarted,
  },
  completed: {
    progress: 0,
    loggedOn: null,
    streakDays: 0,
    loggedActions: [],
    restarted,
  },
})
const initialChallengeProgress = createEmptyProgress(false)
const zeroChallengeProgress = createEmptyProgress(true)

const actionStatements: Record<string, string[]> = {
  Physical: [
    "I made time to rest and recharge.",
    "I moved my body in a way that felt comfortable.",
    "I took one step toward a healthier routine.",
  ],
  Spiritual: [
    "I made time for prayer, du’a, or remembrance.",
    "I practiced patience and self-compassion.",
    "I took a quiet moment to reconnect with what matters.",
  ],
  Social: [
    "I reached out to someone I trust.",
    "I listened with care during a conversation.",
    "I expressed a need or boundary respectfully.",
  ],
}

const getDateKey = (date: Date) => date.toISOString().slice(0, 10)

const isChallengeProgress = (value: unknown): value is ChallengeProgress => {
  if (typeof value !== "object" || value === null) return false
  const progress = Reflect.get(value, "progress")
  const loggedOn = Reflect.get(value, "loggedOn")
  const streakDays = Reflect.get(value, "streakDays")
  const loggedActions = Reflect.get(value, "loggedActions")
  const restarted = Reflect.get(value, "restarted")
  const isLoggedAction = (action: unknown) =>
    typeof action === "object" &&
    action !== null &&
    typeof Reflect.get(action, "date") === "string" &&
    typeof Reflect.get(action, "statement") === "string"
  return (
    typeof progress === "number" &&
    progress >= 0 &&
    progress <= 100 &&
    (loggedOn === null || typeof loggedOn === "string") &&
    typeof streakDays === "number" &&
    streakDays >= 0 &&
    Array.isArray(loggedActions) &&
    loggedActions.every(isLoggedAction) &&
    typeof restarted === "boolean"
  )
}

const isChallengeProgressMap = (
  value: unknown,
): value is ChallengeProgressMap =>
  typeof value === "object" &&
  value !== null &&
  Object.keys(initialChallengeProgress).every((id) =>
    isChallengeProgress(Reflect.get(value, id)),
  )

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
    primaryAction: "Log Today’s Action",
    primaryIcon: "3b906",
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
    primaryAction: "Log Today’s Action",
    primaryIcon: "3b906",
    retrospective: true,
  },
]

const challengeGuidance: Record<
  string,
  { questions: string[]; advice: string }
> = {
  Physical: {
    questions: [
      "How have your sleep, energy, or daily routines been affecting you?",
      "What is one small change that could help your body feel more rested?",
    ],
    advice:
      "Choose one manageable habit for today, such as a short stretch or a calmer bedtime routine. Small, steady changes are easier to maintain.",
  },
  Spiritual: {
    questions: [
      "Which practice has helped you feel grounded or closer to Allah lately?",
      "What worry could you meet with patience and self-compassion?",
    ],
    advice:
      "Keep your next step gentle and consistent: a brief du’a, a moment of dhikr, or a few quiet minutes for reflection.",
  },
  Social: {
    questions: [
      "Which recent interaction left you feeling supported or drained?",
      "What is one need you could express kindly to someone you trust?",
    ],
    advice:
      "Make space for respectful boundaries and meaningful connection. Consider reaching out to a trusted person if you need support.",
  },
}

function ChallengeCard({
  card,
  progress,
  onLogAction,
}: {
  card: typeof challengeCards[number]
  progress: ChallengeProgress
  onLogAction: (challengeId: string, statement: string) => boolean
}) {
  const [reflectionsOpen, setReflectionsOpen] = useState(false)
  const [actionPickerOpen, setActionPickerOpen] = useState(false)
  const [selectedStatement, setSelectedStatement] = useState("")
  const guidance = challengeGuidance[card.category]
  const loggedToday = progress.loggedOn === getDateKey(new Date())
  const progressSuffix =
    card.id === "physical"
      ? "completed"
      : card.id === "spiritual"
        ? "consistent"
        : "finished"
  const progressLabel =
    card.id === "physical"
      ? `Day ${Math.max(1, Math.round((progress.progress / 100) * 14))} of 14`
      : card.progressLabel
  const status =
    progress.progress === 0
      ? progress.restarted
        ? "Restarted"
        : "Not Started"
      : progress.progress >= 100
        ? card.id === "completed"
          ? "Archived"
          : "On Track"
        : progress.progress < card.progress
          ? "In Progress"
          : card.status
  const challengeDate =
    card.id === "completed" &&
    (progress.restarted || progress.progress < 100)
      ? progress.restarted
        ? "Challenge restarted"
        : "In progress"
      : card.date
  const streakLabel =
    card.id === "completed"
      ? progress.progress >= 100
        ? "Completed"
        : progress.restarted
          ? "Restarted"
          : "In Progress"
      : `${progress.streakDays} Days Streak`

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
              card.id === "completed" && progress.progress >= 100
                ? "complete"
                : "streak"
            }`}
          >
            <img src={asset(card.streakIcon!)} alt="" />
            {streakLabel}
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
          {challengeDate}
        </p>
      </div>

      <div className="progress-panel">
        <div className="progress-title">
          <span>{progressLabel}</span>
          <strong>{progress.progress}% {progressSuffix}</strong>
        </div>
        <div className="progress-track">
          <i
            className={card.progressTone}
            style={{ width: `${progress.progress}%` }}
          />
        </div>
        <div className="progress-meta">
          <span>
            <img src={asset(card.habitIcon)} alt="" />
            {progress.loggedActions.length} actions logged
          </span>
          <strong>{status}</strong>
        </div>
      </div>

      <div className="tracker-card-actions">
        <button
          type="button"
          className={`log-action ${loggedToday ? "logged" : ""}`}
          aria-expanded={actionPickerOpen}
          aria-controls={`challenge-action-${card.id}`}
          disabled={loggedToday}
          onClick={() => {
            setSelectedStatement("")
            setActionPickerOpen((value) => !value)
          }}
        >
          <img src={asset(card.primaryIcon!)} alt="" />
          {loggedToday ? "Action Logged Today" : card.primaryAction}
        </button>
        <button
          type="button"
          className="reflection-action"
          aria-expanded={reflectionsOpen}
          aria-controls={`linked-reflections-${card.id}`}
          onClick={() => setReflectionsOpen((value) => !value)}
        >
          <img src={asset(card.retrospective ? "f3cec" : "0fbc8")} alt="" />
          View {progress.loggedActions.length} Linked Reflections
        </button>
      </div>
      {loggedToday && progress.loggedActions.length > 0 && (
        <p className="challenge-action-saved">
          Today: “{progress.loggedActions[progress.loggedActions.length - 1].statement}”
        </p>
      )}
      {actionPickerOpen && !loggedToday && (
        <div
          className="challenge-action-picker"
          id={`challenge-action-${card.id}`}
        >
          <strong>Choose what you did today</strong>
          <div role="group" aria-label={`${card.category} action statements`}>
            {actionStatements[card.category].map((statement) => (
              <button
                type="button"
                className={selectedStatement === statement ? "selected" : ""}
                aria-pressed={selectedStatement === statement}
                onClick={() => setSelectedStatement(statement)}
                key={statement}
              >
                {statement}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="save-challenge-action"
            disabled={!selectedStatement}
            onClick={() => {
              if (onLogAction(card.id, selectedStatement)) {
                setActionPickerOpen(false)
                setSelectedStatement("")
              }
            }}
          >
            Save today&apos;s action
          </button>
        </div>
      )}
      {reflectionsOpen && (
        <div
          className="linked-reflections-panel"
          id={`linked-reflections-${card.id}`}
        >
          {progress.loggedActions.length > 0 && (
            <div className="linked-action-history">
              <strong>Logged check-ins</strong>
              <ul>
                {[...progress.loggedActions].reverse().map((action, index) => (
                  <li key={`${action.date}-${index}`}>
                    <small>
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                      }).format(new Date(`${action.date}T00:00:00`))}
                    </small>
                    {action.statement}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <strong className="linked-reflections-title">
            Reflection questions · {card.category}
          </strong>
          <ul>
            {guidance.questions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
          <p className="linked-reflections-advice">
            <strong>A gentle suggestion</strong>
            {guidance.advice}
          </p>
        </div>
      )}
    </article>
  )
}

export default function Tracker({
  onStartNew,
  onNavigate,
  profileName,
  onSignOut,
}: {
  onStartNew: () => void
  onNavigate: (destination: MainSection) => void
  profileName: string
  onSignOut: () => void
}) {
  const [filter, setFilter] = useState<Filter>("All (3)")
  const [showNotice, setShowNotice] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [challengeProgress, setChallengeProgress] = useState(
    initialChallengeProgress,
  )
  const [progressError, setProgressError] = useState("")

  useEffect(() => {
    try {
      const savedProgress = window.localStorage.getItem(progressStorageKey)
      if (savedProgress === null) return
      const parsedProgress: unknown = JSON.parse(savedProgress)
      if (!isChallengeProgressMap(parsedProgress)) {
        throw new Error("Saved challenge progress has an invalid format.")
      }
      setChallengeProgress(parsedProgress)
    } catch (error) {
      setProgressError(
        error instanceof Error
          ? `Challenge progress could not be loaded: ${error.message}`
          : "Challenge progress could not be loaded from this browser.",
      )
    }
  }, [])

  const saveChallengeProgress = (nextProgress: ChallengeProgressMap) => {
    try {
      window.localStorage.setItem(
        progressStorageKey,
        JSON.stringify(nextProgress),
      )
      setChallengeProgress(nextProgress)
      setProgressError("")
      return true
    } catch (error) {
      setProgressError(
        error instanceof Error
          ? `Challenge progress could not be saved: ${error.message}`
          : "Challenge progress could not be saved in this browser.",
      )
      return false
    }
  }

  const logChallengeAction = (challengeId: string, statement: string) => {
    const currentProgress = challengeProgress[challengeId]
    if (!currentProgress || currentProgress.loggedOn === getDateKey(new Date())) {
      return false
    }

    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const nextProgress = {
      ...challengeProgress,
      [challengeId]: {
        ...currentProgress,
        progress: Math.min(currentProgress.progress + 10, 100),
        loggedOn: getDateKey(new Date()),
        streakDays:
          currentProgress.loggedOn === getDateKey(yesterday)
            ? currentProgress.streakDays + 1
            : currentProgress.loggedOn === null
              ? currentProgress.streakDays + 1
              : 1,
        loggedActions: [
          ...currentProgress.loggedActions,
          { date: getDateKey(new Date()), statement },
        ],
        restarted: false,
      },
    }
    return saveChallengeProgress(nextProgress)
  }

  const restartAllProgress = () => {
    if (
      !window.confirm(
        "Restart all challenge progress? This resets every progress value, streak, and logged action to zero.",
      )
    ) {
      return
    }
    saveChallengeProgress(zeroChallengeProgress)
  }

  const activeChallengeCount = challengeCards.filter(
    (card) => challengeProgress[card.id].progress < 100,
  ).length
  const totalSustainedDays = Object.values(challengeProgress).reduce(
    (total, progress) => total + progress.streakDays,
    0,
  )
  const totalActionsLogged = Object.values(challengeProgress).reduce(
    (total, progress) => total + progress.loggedActions.length,
    0,
  )

  const visibleCards = challengeCards.filter((card) => {
    if (filter === "All (3)") return true
    if (filter === "Archived / Completed") {
      const completedProgress = challengeProgress[card.id]
      return completedProgress.progress >= 100 && !completedProgress.restarted
    }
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
            aria-expanded={showProfile}
            aria-controls="tracker-profile-menu"
            onClick={() => setShowProfile((value) => !value)}
          >
            <img src={asset("59e02")} alt="" />
          </button>
          {showNotice && (
            <div className="tracker-notice">You’re all caught up.</div>
          )}
          {showProfile && (
            <div className="tracker-profile-menu" id="tracker-profile-menu">
              <strong>{profileName}</strong>
              <button type="button" onClick={onSignOut}>
                Sign out
              </button>
            </div>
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
            <strong>{activeChallengeCount} Active</strong>
            <small>Challenges</small>
          </div>
          <div>
            <span className="gold">
              <img src={asset("28573")} alt="" />
            </span>
            <strong>{totalSustainedDays} Days</strong>
            <small>Sustained</small>
          </div>
          <div>
            <span className="mint">
              <img src={asset("865f1")} alt="" />
            </span>
            <strong>{totalActionsLogged} Logged</strong>
            <small>Actions</small>
          </div>
        </section>
        <button
          type="button"
          className="restart-progress-button"
          onClick={restartAllProgress}
        >
          Restart all progress
        </button>
        {progressError && (
          <p className="progress-error" role="alert">
            {progressError}
          </p>
        )}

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
              progress={challengeProgress[card.id]}
              onLogAction={logChallengeAction}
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
