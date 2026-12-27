import { useEffect, useState } from "react"
import { loadStickerProgress, type StickerProgress } from "../lib/journalRewards"
import "./growth-tree-simple.css"

const asset = (name: string) => `/assets/${name}.svg`

type StageId = "seedling" | "sprouting" | "flourishing"

const stages: {
  id: StageId
  label: string
  description: string
  entriesNeeded: number
  nextLabel: string | null
  foliageScale: number
  foliageOpacity: number
}[] = [
  {
    id: "seedling",
    label: "Seedling",
    description: "Your tree has just sprouted. Keep going.",
    entriesNeeded: 10,
    nextLabel: "Sprouting",
    foliageScale: 0.76,
    foliageOpacity: 0.65,
  },
  {
    id: "sprouting",
    label: "Sprouting",
    description: "Your tree is growing branches. Consistency is paying off.",
    entriesNeeded: 30,
    nextLabel: "Flourishing",
    foliageScale: 1,
    foliageOpacity: 1,
  },
  {
    id: "flourishing",
    label: "Flourishing",
    description: "A full, blossoming tree. MashaAllah.",
    entriesNeeded: 30,
    nextLabel: null,
    foliageScale: 1.08,
    foliageOpacity: 1,
  },
]

const entriesForStage: Record<StageId, number> = {
  seedling: 0,
  sprouting: 10,
  flourishing: 30,
}

export default function GrowthTreeSimple() {
  const [stickerProgress, setStickerProgress] = useState<StickerProgress>({
    totalEntries: 0,
    todayEntries: 0,
    latestSticker: null,
    stickers: [],
  })

  useEffect(() => {
    void loadStickerProgress()
      .then(setStickerProgress)
      .catch(() => undefined)
  }, [])

  const totalEntries = stickerProgress.totalEntries
  const currentStage =
    totalEntries >= entriesForStage.flourishing
      ? stages[2]
      : totalEntries >= entriesForStage.sprouting
        ? stages[1]
        : stages[0]
  const stageEntries =
    totalEntries - entriesForStage[currentStage.id as StageId]
  const progressPercent = Math.min(
    (stageEntries / currentStage.entriesNeeded) * 100,
    100,
  )
  const entriesRemaining = currentStage.nextLabel
    ? Math.max(currentStage.entriesNeeded - stageEntries, 0)
    : 0

  return (
    <div className="gts-embedded">
      <section className="gts-tree-card">
          <div className="gts-stage-heading">
            <strong>{currentStage.label}</strong>
            <span>
              {totalEntries} saved {totalEntries === 1 ? "reflection" : "reflections"}
            </span>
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
                alt="Growth tree"
                style={{
                  transform: `scale(${currentStage.foliageScale})`,
                  opacity: currentStage.foliageOpacity,
                }}
              />
            </div>
          </div>

          <div className="gts-progress">
            <div className="gts-progress-copy">
              {currentStage.nextLabel ? (
                <>
                  <strong>
                    {entriesRemaining} more {entriesRemaining === 1 ? "reflection" : "reflections"} until{" "}
                    {currentStage.nextLabel}
                  </strong>
                  <p>{currentStage.description}</p>
                </>
              ) : (
                <>
                  <strong>Your tree is fully grown</strong>
                  <p>Every reflection keeps it thriving.</p>
                </>
              )}
            </div>
            <div
              className="gts-progress-track"
              role="progressbar"
              aria-label="Progress to next tree stage"
              aria-valuemin={0}
              aria-valuemax={currentStage.entriesNeeded}
              aria-valuenow={stageEntries}
            >
              <i style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        </section>

        <section className="gts-stickers">
          <div className="gts-stickers-heading">
            <h2>Your Stickers</h2>
            <span>
              You earn one sticker for every journal reflection you save.
            </span>
          </div>

          {stickerProgress.latestSticker ? (
            <div className="gt-latest-sticker">
              <span
                className={`gt-sticker-art ${stickerProgress.latestSticker.tone}`}
              >
                <img src={asset(stickerProgress.latestSticker.icon)} alt="" />
              </span>
              <div>
                <small>NEWEST STICKER</small>
                <h3>{stickerProgress.latestSticker.name}</h3>
                <p>{stickerProgress.latestSticker.message}</p>
              </div>
            </div>
          ) : (
            <div className="gt-sticker-empty">
              Save your first reflection to earn a sticker for your tree.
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

        <p className="gts-note">
          Missed a day? That's okay — your tree keeps everything you've already
          grown.
        </p>
    </div>
  )
}
