import { useEffect, useRef, useState } from "react"
import "./journal-entry.css"

const asset = (name: string) => `/assets/${name}.svg`

const moods = [
  { id: "sakinah", title: "Seeking Sakinah", description: "Serene repose" },
  { id: "fatigued", title: "Heavy / Fatigued", description: "Body needs rest" },
  { id: "grateful", title: "Grateful Heart", description: "Alhamdulillah" },
  { id: "restless", title: "Restless Mind", description: "Surrendering worry" },
]

const defaultReflection = `Today the workload felt overwhelming and my body was craving rest before Isha. I reminded myself that even pausing to breathe with bismillah is an act of mindfulness. Going to bed with Dhikr, leaving unresolved deadlines in His hands...`
const maxImageSize = 10 * 1024 * 1024

type JournalImage = {
  id: string
  name: string
  url: string
}

export default function JournalEntry({
  onBack,
  onSave,
}: {
  onBack: () => void
  onSave: () => void
}) {
  const [mood, setMood] = useState("sakinah")
  const [reflection, setReflection] = useState(defaultReflection)
  const [tags, setTags] = useState([
    "#PhysicalHealth",
    "#Tawakkul",
    "#SleepSunnah",
    "#Gratitude",
  ])
  const [recording, setRecording] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [shared, setShared] = useState(false)
  const [images, setImages] = useState<JournalImage[]>([])
  const [imageError, setImageError] = useState("")
  const imageInputRef = useRef<HTMLInputElement>(null)
  const imageUrlsRef = useRef<string[]>([])

  useEffect(() => {
    return () => imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const addImages = (files: FileList | null) => {
    if (!files) return

    const availableSlots = Math.max(0, 4 - images.length)
    const selectedFiles = Array.from(files).slice(0, availableSlots)
    const validFiles = selectedFiles.filter(
      (file) => file.type.startsWith("image/") && file.size <= maxImageSize,
    )

    if (availableSlots === 0) {
      setImageError("You can attach up to 4 images.")
      return
    }

    if (validFiles.length !== selectedFiles.length) {
      setImageError("Choose image files smaller than 10 MB.")
    } else if (files.length > availableSlots) {
      setImageError("Only the first 4 images were added.")
    } else {
      setImageError("")
    }

    const nextImages = validFiles.map((file) => {
      const url = URL.createObjectURL(file)
      imageUrlsRef.current.push(url)
      return {
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        name: file.name,
        url,
      }
    })

    setImages((current) => [...current, ...nextImages])
    if (imageInputRef.current) imageInputRef.current.value = ""
  }

  const removeImage = (image: JournalImage) => {
    URL.revokeObjectURL(image.url)
    imageUrlsRef.current = imageUrlsRef.current.filter(
      (url) => url !== image.url,
    )
    setImages((current) => current.filter((item) => item.id !== image.id))
    setImageError("")
  }

  return (
    <div className="journal-app">
      <header className="journal-header">
        <div className="journal-header-left">
          <button type="button" aria-label="Go back" onClick={onBack}>
            <img src={asset("e6a09")} alt="" />
          </button>
          <h1>New Journal Entry</h1>
        </div>
        <div className="journal-header-right">
          <button type="button" aria-label="More options">
            <img src={asset("2c580")} alt="" />
          </button>
          <button
            type="button"
            className="journal-profile"
            aria-label="Open profile"
          >
            <img src={asset("59e02")} alt="" />
          </button>
        </div>
      </header>

      <main className="journal-main">
        <div className="journal-context">
          <span>
            <img src={asset("8685a")} alt="" />
            Linked: Sleep Routine &amp; Workload
          </span>
          <span>
            <img src={asset("e1d44")} alt="" />
            Shawwal 15, 1445 AH
          </span>
        </div>

        <section className="reflection-card">
          <div className="reflection-intro">
            <span>
              <i />
              MUHASABAH • NIGHTLY RECKONING
            </span>
            <h2>Spiritual Reflection</h2>
            <p>
              Quiet your thoughts, acknowledge your physical vessels, and align
              with divine peace.
            </p>
          </div>
          <div className="mood-heading">
            <strong>How is your heart &amp; energy right now?</strong>
            <span>
              {moods
                .find((item) => item.id === mood)
                ?.title.replace("Seeking ", "")}{" "}
              selected
            </span>
          </div>
          <div className="mood-grid">
            {moods.map((item) => (
              <button
                type="button"
                className={mood === item.id ? "active" : ""}
                onClick={() => setMood(item.id)}
                key={item.id}
              >
                <span className="mood-dot" />
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="prompt-card">
          <span className="prompt-icon">
            <img src={asset("d08f3")} alt="" />
          </span>
          <div>
            <div>
              <strong>REFLECTIVE PROMPT</strong>
              <i />
              Evening Guidance
            </div>
            <p>
              When physical fatigue weighs upon you, what is one blessing you
              can thank Allah for, and what burden can you surrender to Him
              tonight?
            </p>
          </div>
        </section>

        <section className="entry-card">
          <div className="entry-meta">
            <span>
              <img src={asset("886e1")} alt="" />
              Private &amp; Encrypted
            </span>
            <div>
              <span>{reflection.length} chars</span>
              <button
                type="button"
                className={recording ? "recording" : ""}
                onClick={() => setRecording((value) => !value)}
              >
                <img src={asset("3a3c0")} alt="" />
                {recording ? "Recording..." : "0:42 Note"}
                <img src={asset("8b22e")} alt="" />
              </button>
            </div>
          </div>
          <textarea
            value={reflection}
            onChange={(event) => setReflection(event.target.value)}
            aria-label="Reflection text"
          />
          <div className="journal-images">
            <div className="journal-images-heading">
              <div>
                <strong>Diary images</strong>
                <span>
                  {images.length
                    ? `${images.length} of 4 attached`
                    : "Add moments that support your reflection"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={images.length >= 4}
              >
                <img src="/assets/journal-add-image.svg" alt="" />
                Add image
              </button>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => addImages(event.target.files)}
                aria-label="Choose diary images"
              />
            </div>
            {images.length === 0 && (
              <button
                type="button"
                className="journal-image-empty"
                onClick={() => imageInputRef.current?.click()}
              >
                <span>
                  <img src="/assets/journal-add-image.svg" alt="" />
                </span>
                <strong>Add an image to your diary</strong>
                <small>Tap to choose a photo from your device</small>
              </button>
            )}
            {images.length > 0 && (
              <div className="journal-image-grid">
                {images.map((image) => (
                  <figure key={image.id}>
                    <img src={image.url} alt={image.name} />
                    <figcaption>{image.name}</figcaption>
                    <button
                      type="button"
                      onClick={() => removeImage(image)}
                      aria-label={`Remove ${image.name}`}
                    >
                      <img src={asset("092a1")} alt="" />
                    </button>
                  </figure>
                ))}
              </div>
            )}
            {imageError && (
              <p className="journal-image-error" role="alert">
                {imageError}
              </p>
            )}
          </div>
          <div className="journal-tags">
            {tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
            <button
              type="button"
              aria-label="Add tag"
              onClick={() => {
                if (!tags.includes("#Sabr"))
                  setTags((current) => [...current, "#Sabr"])
              }}
            >
              <img src={asset("23c14")} alt="" />
            </button>
          </div>
          <div className="entry-actions">
            <button type="button" className="save-reflection" onClick={onSave}>
              <img src={asset("6ca72")} alt="" />
              Save &amp; Lock Reflection
            </button>
            <button
              type="button"
              className={shared ? "mentor-share shared" : "mentor-share"}
              onClick={() => setShared((value) => !value)}
            >
              <img src={asset("63da6")} alt="" />
              {shared ? "Shared Anonymously" : "Share with Mentor (Anonymous)"}
            </button>
          </div>
        </section>

        <section className="dua-card">
          <div className="dua-heading">
            <span>
              <i>
                <img src={asset("d16c1")} alt="" />
              </i>
              Recommended Prophetic Du’a
            </span>
            <strong>Fatigue &amp; Distress</strong>
          </div>
          <div className="dua-copy">
            <p lang="ar" dir="rtl">
              اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ
            </p>
            <blockquote>
              “O Allah, I seek refuge in You from grief and sadness, from
              weakness and laziness.”
            </blockquote>
          </div>
          <div className="dua-meta">
            <button type="button" onClick={() => setPlaying((value) => !value)}>
              <img src={asset("81a9c")} alt="" />
              {playing ? "Pause Recitation" : "Recitation (0:18)"}
            </button>
            <span>
              <img src={asset("5e80b")} alt="" />
              Sahih al-Bukhari
            </span>
          </div>
          <div className="body-right">
            <img src={asset("590db")} alt="" />
            <span>
              “Your body has a right over you.” — Prophet
              <br />
              Muhammad ﷺ
            </span>
          </div>
        </section>
      </main>
    </div>
  )
}
