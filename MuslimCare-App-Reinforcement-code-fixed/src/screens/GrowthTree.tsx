import { useEffect, useState } from "react"
import type { MainSection } from "../App"
import {
  loadStickerProgress,
  type StickerProgress,
} from "../lib/journalRewards"
import { AppHeader, PrimaryNav } from "./AppChrome"
import "./growth-tree.css"

const asset = (name: string) => `/assets/${name}.svg`

type StageId = "seedling" | "sprouting" | "flourishing"

const stages: {
  id: StageId
  label: string
  days: string
  level: string
  xp: number
  xpMax: number
  progressLabel: string
  foliageScale: number
  foliageOpacity: number
}[] = [
  {
    id: "seedling",
    label: "Seedling",
    days: "Day 1–3",
    level: "Level 1: Tender Sprout",
    xp: 95,
    xpMax: 150,
    progressLabel: "Progress to Rooted Sapling",
    foliageScale: 0.76,
    foliageOpacity: 0.65,
  },
  {
    id: "sprouting",
    label: "Sprouting",
    days: "Day 7–14",
    level: "Level 4: Flourishing Branch",
    xp: 380,
    xpMax: 500,
    progressLabel: "Progress to Blossoming Canopy",
    foliageScale: 1,
    foliageOpacity: 1,
  },
  {
    id: "flourishing",
    label: "Flourishing",
    days: "Day 30+",
    level: "Level 7: Blossoming Canopy",
    xp: 740,
    xpMax: 800,
    progressLabel: "Progress to Eternal Orchard",
    foliageScale: 1.08,
    foliageOpacity: 1,
  },
]

const pillars = [
  {
    id: "body",
    title: "Physical (Body)",
    subtitle: "Box breathing & sleep",
    watered: "85% Watered",
    badgeTone: "mint",
    icon: "1dd49",
    leafIcon: "900f6",
    leaves: "+12 Emerald leaves",
    leafTone: "green",
  },
  {
    id: "mind",
    title: "Psychological (Mind)",
    subtitle: "Gratitude logs & pause",
    watered: "70% Watered",
    badgeTone: "teal",
    icon: "f656e",
    leafIcon: "71cd9",
    leaves: "+10 Teal leaves",
    leafTone: "green",
  },
  {
    id: "kinship",
    title: "Social (Kinship)",
    subtitle: "Silaturrahim & Sabr",
    watered: "60% Watered",
    badgeTone: "gold",
    icon: "3368f",
    leafIcon: "27d21",
    leaves: "+8 Amber leaves",
    leafTone: "amber",
  },
  {
    id: "ruh",
    title: "Spiritual (Ruh)",
    subtitle: "Adhkar & 5 Salah daily",
    watered: "95% Watered",
    badgeTone: "mint",
    icon: "59def",
    leafIcon: "4f84b",
    leaves: "+15 Blossoms",
    leafTone: "emerald",
  },
]

export default function GrowthTree({
  onBack,
  onNavigate,
}: {
  onBack: () => void
  onNavigate: (destination: MainSection) => void
}) {
  const [selectedStage, setSelectedStage] = useState<StageId>("sprouting")
  const [graceInfoOpen, setGraceInfoOpen] = useState(false)
  const [milestoneStatus, setMilestoneStatus] = useState("")
  const [stickerProgress, setStickerProgress] = useState<StickerProgress>({
    totalEntries: 0,
    todayEntries: 0,
    latestSticker: null,
    stickers: [],
  })

  const currentStage =
    stages.find((stage) => stage.id === selectedStage) ?? stages[1]
  const currentXp = Math.min(
    currentStage.xp + stickerProgress.totalEntries * 15,
    currentStage.xpMax,
  )
  const previousXp = Math.min(
    currentStage.xp +
      (stickerProgress.totalEntries - stickerProgress.todayEntries) * 15,
    currentStage.xpMax,
  )
  const todayXp = currentXp - previousXp
  const previousXpPercent = (previousXp / currentStage.xpMax) * 100
  const todayXpPercent = (todayXp / currentStage.xpMax) * 100

  useEffect(() => {
    void loadStickerProgress()
      .then(setStickerProgress)
      .catch(() => undefined)
  }, [])

  return (
    <div className="core-page growth-tree-page">
      <AppHeader section="Journal" />

      <main className="gt-main">
        <section className="gt-subheader">
          <div className="gt-nav-row">
            <div className="gt-back-group">
              <button
                type="button"
                className="gt-back-button"
                onClick={onBack}
                aria-label="Go back"
              >
                <img src={asset("c48d9")} alt="" />
              </button>
              <span>Growth Tree</span>
            </div>

            <button
              type="button"
              className="gt-grace-pill"
              onClick={() => setGraceInfoOpen((value) => !value)}
            >
              <img src={asset("426c2")} alt="" />
              <span>1 Grace Day Active</span>
            </button>
          </div>

          {graceInfoOpen && (
            <p className="gt-grace-note">
              Your Streak Shield protects your 14-day garden progress if you
              miss one day.
            </p>
          )}

          <div className="gt-heading">
            <h1>Spiritual Habit Garden</h1>
            <p>
              Nurture your inner state with daily consistency &amp; holistic
              barakah.
            </p>
          </div>
        </section>

        <section className="gt-milestone-card">
          <div className="gt-sheen-top" aria-hidden="true" />
          <div className="gt-sheen-bottom" aria-hidden="true" />

          <div className="gt-stats-strip">
            <span className="gt-level-pill">
              <img src={asset("c4f4f")} alt="" />
              {currentStage.level}
            </span>
            <div className="gt-meta-pills">
              <span className="gt-days-pill">
                <img src={asset("1d693")} alt="" />
                14 Days
              </span>
              <span className="gt-protected-pill">
                <img src={asset("b73c1")} alt="" />
                Protected
              </span>
            </div>
          </div>

          <div className="gt-xp-block">
            <div className="gt-xp-row">
              <span>{currentStage.progressLabel}</span>
              <strong>
                {currentXp} <small>/ {currentStage.xpMax} XP</small>
              </strong>
            </div>
            <div className="gt-xp-track" aria-hidden="true">
              <i
                className="gt-xp-accumulated"
                style={{ width: `${previousXpPercent}%` }}
              />
              <i
                className="gt-xp-today"
                style={{ width: `${todayXpPercent}%` }}
              />
            </div>
            <div className="gt-xp-earned">
              <img src={asset("900f6")} alt="" />
              <p>
                {todayXp > 0 ? (
                  <>
                    <strong>+{todayXp} XP earned today</strong> from{" "}
                    {stickerProgress.todayEntries} saved{" "}
                    {stickerProgress.todayEntries === 1
                      ? "reflection"
                      : "reflections"}
                  </>
                ) : (
                  <>
                    <strong>No journal XP yet today.</strong> Save a reflection
                    to add a lighter growth segment.
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="gt-stage-viewport">
            <div className="gt-sky-backdrop" aria-hidden="true" />
            <div className="gt-celestial-halo" aria-hidden="true" />

            <div className="gt-tree-canvas">
              <img className="gt-layer gt-shadow" src={asset("99be1")} alt="" />
              <img className="gt-layer gt-mound" src={asset("383d4")} alt="" />
              <img className="gt-layer gt-sprout" src={asset("7ac56")} alt="" />
              <img className="gt-layer gt-trunk" src={asset("209f3")} alt="" />
              <img
                className="gt-layer gt-foliage"
                src={asset("5ae13")}
                alt="Spiritual habit garden tree"
                style={{
                  transform: `scale(${currentStage.foliageScale})`,
                  opacity: currentStage.foliageOpacity,
                }}
              />
              <img
                className="gt-layer gt-node-body"
                src={asset("b2c75")}
                alt=""
              />
              <img
                className="gt-layer gt-node-ruh"
                src={asset("ece1b")}
                alt=""
              />
              <img
                className="gt-layer gt-node-mind"
                src={asset("3901f")}
                alt=""
              />
              <div className="gt-node-locked">
                <img className="gt-locked-outer" src={asset("7568b")} alt="" />
                <img className="gt-locked-inner" src={asset("ad87b")} alt="" />
              </div>
            </div>

            <div className="gt-legend-chips">
              <span>
                <i className="dot-body" />
                Body
              </span>
              <span>
                <i className="dot-mind" />
                Mind
              </span>
              <span>
                <i className="dot-kinship" />
                Kinship
              </span>
              <span>
                <i className="dot-ruh" />
                Ruh
              </span>
            </div>
          </div>
        </section>

        <section className="gt-evolution-section">
          <div className="gt-section-head">
            <h2>Tree Evolution Stages</h2>
            <span>Tap to inspect preview</span>
          </div>
          <div
            className="gt-stage-switcher"
            role="tablist"
            aria-label="Tree evolution stages"
          >
            {stages.map((stage) => {
              const active = selectedStage === stage.id
              return (
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={active ? "active" : ""}
                  onClick={() => setSelectedStage(stage.id)}
                  key={stage.id}
                >
                  <strong>
                    {stage.label}
                    {stage.id === "sprouting" && <i aria-hidden="true" />}
                  </strong>
                  <small>{stage.days}</small>
                </button>
              )
            })}
          </div>
        </section>

        <section className="gt-sticker-section">
          <div className="gt-sticker-heading">
            <div>
              <span>JOURNAL REWARDS</span>
              <h2>Encouragement Sticker Garden</h2>
              <p>
                Every saved journal entry adds 15 XP and earns a sticker for
                your Growth Tree.
              </p>
            </div>
            <strong>{stickerProgress.totalEntries}</strong>
          </div>

          {stickerProgress.latestSticker ? (
            <div className="gt-latest-sticker">
              <span
                className={`gt-sticker-art ${stickerProgress.latestSticker.tone}`}
              >
                <img src={asset(stickerProgress.latestSticker.icon)} alt="" />
              </span>
              <div>
                <small>LATEST ENCOURAGEMENT</small>
                <h3>{stickerProgress.latestSticker.name}</h3>
                <p>{stickerProgress.latestSticker.message}</p>
              </div>
            </div>
          ) : (
            <div className="gt-sticker-empty">
              Save your first journal reflection to grow your tree and unlock a
              sticker.
            </div>
          )}

          <div className="gt-sticker-grid">
            {stickerProgress.stickers.map((sticker) => (
              <article
                className={sticker.count > 0 ? "unlocked" : "locked"}
                key={sticker.id}
              >
                <span className={`gt-sticker-art ${sticker.tone}`}>
                  <img src={asset(sticker.icon)} alt="" />
                </span>
                <strong>{sticker.name}</strong>
                <small>
                  {sticker.count > 0
                    ? `Collected ${sticker.count}`
                    : "Not yet collected"}
                </small>
              </article>
            ))}
          </div>
        </section>

        <section className="gt-pillars-section">
          <div className="gt-section-head">
            <div>
              <img src={asset("182dd")} alt="" />
              <h2>Pillar Balance &amp; Foliage</h2>
            </div>
            <span>45 Leaves Total</span>
          </div>

          <div className="gt-pillar-grid">
            {pillars.map((pillar) => (
              <article className="gt-pillar-card" key={pillar.id}>
                <div className="gt-pillar-top">
                  <span className="gt-pillar-icon">
                    <img src={asset(pillar.icon)} alt="" />
                  </span>
                  <span className={`gt-watered ${pillar.badgeTone}`}>
                    {pillar.watered}
                  </span>
                </div>
                <div className="gt-pillar-copy">
                  <h3>{pillar.title}</h3>
                  <p>{pillar.subtitle}</p>
                </div>
                <div className={`gt-leaf-count ${pillar.leafTone}`}>
                  <img src={asset(pillar.leafIcon)} alt="" />
                  <span>{pillar.leaves}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="gt-celebration-card">
          <div className="gt-celebration-glow" aria-hidden="true" />
          <div className="gt-celebration-head">
            <span className="gt-celebration-icon">
              <img src={asset("05097")} alt="" />
            </span>
            <div>
              <h2>New Branch Grown!</h2>
              <p>
                Alhamdulillah! 14 days of mindful journaling &amp; dhikr
                achieved.
              </p>
            </div>
          </div>

          <div className="gt-badges-grid">
            <div className="gt-badge-tile">
              <img src={asset("53704")} alt="" />
              <span>Consistency Master</span>
            </div>
            <div className="gt-badge-tile">
              <img src={asset("6ae7a")} alt="" />
              <span>Inner Sakinah</span>
            </div>
            <div className="gt-badge-tile">
              <img src={asset("060a6")} alt="" />
              <span>Mindful Soul</span>
            </div>
          </div>

          <div className="gt-dual-actions">
            <button
              type="button"
              className="gt-archive-btn"
              onClick={() =>
                setMilestoneStatus(
                  "Garden Archive: 14-day Sprouting milestone saved.",
                )
              }
            >
              Garden Archive
            </button>
            <button
              type="button"
              className="gt-share-btn"
              onClick={() =>
                setMilestoneStatus(
                  "Barakah summary prepared for sharing with your circle.",
                )
              }
            >
              <span>Share Barakah</span>
              <img src={asset("ff283")} alt="" />
            </button>
          </div>

          {milestoneStatus && (
            <p className="gt-milestone-status" role="status">
              {milestoneStatus}
            </p>
          )}
        </section>

        <aside className="gt-quote-card">
          <span className="gt-quote-icon">
            <img src={asset("cb475")} alt="" />
          </span>
          <div>
            <blockquote>
              “A good word is like a good tree, its root firmly fixed and its
              branches high in the sky.”
            </blockquote>
            <small>Surah Ibrahim • 14:24</small>
          </div>
        </aside>
      </main>

      <PrimaryNav active="journal" onNavigate={onNavigate} />
    </div>
  )
}
