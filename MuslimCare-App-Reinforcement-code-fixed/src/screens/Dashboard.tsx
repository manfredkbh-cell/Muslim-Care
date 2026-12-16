import { useState } from "react"
import type { MainSection } from "../App"
import { PrimaryNav } from "./AppChrome"
import "./dashboard.css"

const asset = (name: string) => `/assets/${name}.svg`

type Pillar = {
  id: string
  title: string
  tag: string
  description: string
  chips: string[]
  icon: string
  tone: "gold" | "mint" | "amber" | "green"
}

const pillars: Pillar[] = [
  {
    id: "physical",
    title: "Physical Well-being",
    tag: "Body",
    description: "Nourishment, vitality & physical ease",
    chips: [
      "Heavy workload",
      "Poor nutrition",
      "Sleep problems",
      "Physical fatigue",
    ],
    icon: "a5c7e",
    tone: "gold",
  },
  {
    id: "psychological",
    title: "Psychological Well-being",
    tag: "Mind",
    description: "Mental peace, clarity & emotional stillness",
    chips: [
      "Stress & anxiety",
      "Low self-esteem",
      "Emotional exhaustion",
      "Overthinking",
    ],
    icon: "b58df",
    tone: "mint",
  },
  {
    id: "social",
    title: "Social & Relations",
    tag: "Kinship",
    description: "Family bonds, community & interpersonal harmony",
    chips: [
      "Conflict with others / clients",
      "Loneliness / isolation",
      "Work-life imbalance",
      "Family friction",
    ],
    icon: "927e8",
    tone: "amber",
  },
  {
    id: "spiritual",
    title: "Spiritual & Heart (Ruh)",
    tag: "Priority",
    description: "Closeness to Allah, sincerity & inner dhikr",
    chips: [
      "Spiritual emptiness",
      "Guilt over past mistakes",
      "Struggling to feel grateful",
      "Missed prayers",
    ],
    icon: "f2c8f",
    tone: "green",
  },
]

const metrics = [
  { label: "Physical", score: 54, color: "#fed65b", text: "#735c00" },
  { label: "Psyche", score: 43, color: "#7dd7be", text: "#00493b" },
  { label: "Social", score: 42, color: "#e9c349", text: "#735c00" },
  { label: "Spiritual", score: 42, color: "#0e6251", text: "#0e6251" },
]

function HarmonyWheel() {
  return (
    <div className="harmony-wheel" aria-label="Overall balance, 45 percent">
      <img className="wheel-track" src={asset("ee03b")} alt="" />
      <img className="wheel-arc arc-one" src={asset("dc784")} alt="" />
      <img className="wheel-arc arc-two" src={asset("66e00")} alt="" />
      <img className="wheel-arc arc-three" src={asset("0ecba")} alt="" />
      <img className="wheel-arc arc-four" src={asset("7478d")} alt="" />
      <div className="wheel-label">
        <span>Balance</span>
        <strong>
          45<small>%</small>
        </strong>
      </div>
    </div>
  )
}

function PillarCard({
  pillar,
  selected,
  onSelect,
  onOpen,
}: {
  pillar: Pillar
  selected: boolean
  onSelect: () => void
  onOpen?: () => void
}) {
  return (
    <article
      className={`pillar-card ${
        pillar.tone === "green" ? "priority-card" : ""
      } ${selected ? "selected-card" : ""}`}
    >
      <button
        className="pillar-heading"
        type="button"
        onClick={onOpen ?? onSelect}
        aria-pressed={selected}
      >
        <span className={`pillar-icon ${pillar.tone}`}>
          <img src={asset(pillar.icon)} alt="" />
        </span>
        <span className="pillar-copy">
          <span className="pillar-title-line">
            <strong>{pillar.title}</strong>
            <span className={`tag ${pillar.tone}`}>{pillar.tag}</span>
          </span>
          <span className="pillar-description">{pillar.description}</span>
        </span>
        <span className="arrow-button">
          <img src={asset("320db")} alt="" />
        </span>
      </button>

      <div className="chips">
        {pillar.chips.map((chip) => (
          <span key={chip}>{chip}</span>
        ))}
      </div>

      <div className={`card-actions ${pillar.tone}`}>
        <button type="button" onClick={onSelect}>
          {selected ? "Area Selected" : "Select Area"}
        </button>
        <button type="button" onClick={onOpen ?? onSelect}>
          Begin Assessment
          <img
            src={asset(
              pillar.tone === "mint"
                ? "4bce0"
                : pillar.tone === "green"
                  ? "4bfbf"
                  : "4b2a0",
            )}
            alt=""
          />
        </button>
      </div>
    </article>
  )
}

export default function Dashboard({
  onOpenChallenge,
  onNavigate,
}: {
  onOpenChallenge: () => void
  onNavigate: (destination: MainSection) => void
}) {
  const [selectedPillar, setSelectedPillar] = useState("spiritual")
  const [showNotice, setShowNotice] = useState(false)

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-lockup">
          <div className="brand-mark">
            <img src={asset("cde31")} alt="" />
          </div>
          <div>
            <span>MUSLIMCARE</span>
            <strong>Challenges</strong>
          </div>
        </div>
        <div className="header-actions">
          <button
            className="notification"
            type="button"
            aria-label="Notifications"
            onClick={() => setShowNotice((value) => !value)}
          >
            <img src={asset("4980d")} alt="" />
          </button>
          <button className="profile" type="button" aria-label="Open profile">
            <img src={asset("59e02")} alt="" />
          </button>
          {showNotice && (
            <div className="notice-popover">You’re all caught up.</div>
          )}
        </div>
      </header>

      <main className="dashboard-main">
        <section className="intro">
          <div className="eyebrow">
            <img src={asset("8c2bb")} alt="" />
            SOUL &amp; BODY COMPASS
          </div>
          <h1>
            Which area of life needs
            <br />
            attention?
          </h1>
          <p>
            Acknowledge where you feel tested. Allah does not burden a soul
            beyond that it can bear. Take a gentle breath and pinpoint today’s
            burden.
          </p>
        </section>

        <section className="harmony-card">
          <div className="card-title">
            <div>
              <img src={asset("5fb45")} alt="" />
              <h2>Overall Harmony Index</h2>
            </div>
            <span>Profile Calibrated</span>
          </div>
          <HarmonyWheel />
          <div className="metrics">
            {metrics.map((metric) => (
              <div className="metric" key={metric.label}>
                <span>
                  <i style={{ background: metric.color }} />
                  {metric.label}
                </span>
                <strong style={{ color: metric.text }}>{metric.score}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="pillar-list" aria-label="Well-being focus areas">
          {pillars.map((pillar) => (
            <PillarCard
              key={pillar.id}
              pillar={pillar}
              selected={selectedPillar === pillar.id}
              onSelect={() => setSelectedPillar(pillar.id)}
              onOpen={pillar.id === "physical" ? onOpenChallenge : undefined}
            />
          ))}
        </section>

        <aside className="reassurance">
          <div className="heart-icon">
            <img src={asset("986a0")} alt="" />
          </div>
          <div>
            <span>DIVINE REASSURANCE</span>
            <blockquote>“Verily, with hardship comes ease.”</blockquote>
            <div className="verse-meta">
              <strong>Surah Ash-Sharh (94:6)</strong>
              <span>
                <img src={asset("deae6")} alt="" />
                Gentle Reflection
              </span>
            </div>
          </div>
        </aside>
      </main>

      <PrimaryNav active="tracker" onNavigate={onNavigate} />
    </div>
  )
}
