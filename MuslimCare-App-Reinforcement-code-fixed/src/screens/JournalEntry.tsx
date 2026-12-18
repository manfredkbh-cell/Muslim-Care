import { useEffect, useRef, useState } from "react"
import { saveJournalProgressEntry } from "../lib/journalRewards"
import { createJournalId, readJournalImage } from "../lib/journalMedia"
import "./journal-entry.css"

const asset = (name: string) => `/assets/${name}.svg`
const maxVoiceDuration = 30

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
  dataUrl: string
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
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl] = useState("")
  const [audioError, setAudioError] = useState("")
  const [saveError, setSaveError] = useState("")
  const [saving, setSaving] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [shared, setShared] = useState(false)
  const [images, setImages] = useState<JournalImage[]>([])
  const [imageError, setImageError] = useState("")
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const recordingStartedAtRef = useRef(0)
  const audioUrlRef = useRef("")
  const imageInputRef = useRef<HTMLInputElement>(null)
  const imageUrlsRef = useRef<string[]>([])

  useEffect(() => {
    if (!recording) return

    const interval = window.setInterval(() => {
      setRecordingSeconds(
        Math.min(
          maxVoiceDuration,
          Math.floor((Date.now() - recordingStartedAtRef.current) / 1000),
        ),
      )
    }, 250)
    const remainingDuration = Math.max(
      0,
      maxVoiceDuration * 1000 -
        (Date.now() - recordingStartedAtRef.current),
    )
    const timeout = window.setTimeout(() => {
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop()
      }
    }, remainingDuration)

    return () => {
      window.clearInterval(interval)
      window.clearTimeout(timeout)
    }
  }, [recording])

  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null
        recorder.stop()
      }
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop())
      imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current)
    }
  }, [])

  const startRecording = async () => {
    setAudioError("")
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setAudioError("Voice recording is not supported in this browser.")
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaStreamRef.current = stream
      const chunks: Blob[] = []
      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data)
      }
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        mediaStreamRef.current = null
        if (chunks.length === 0) {
          setAudioError("No audio was recorded. Please try again.")
        } else {
          const blob = new Blob(chunks, {
            type: recorder.mimeType || "audio/webm",
          })
          const nextUrl = URL.createObjectURL(blob)
          if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current)
          audioUrlRef.current = nextUrl
          setAudioBlob(blob)
          setAudioUrl(nextUrl)
        }
        setRecordingSeconds(
          Math.min(
            maxVoiceDuration,
            Math.ceil((Date.now() - recordingStartedAtRef.current) / 1000),
          ),
        )
        setRecording(false)
      }
      recorder.start()
      recordingStartedAtRef.current = Date.now()
      setRecordingSeconds(0)
      setRecording(true)
    } catch (error) {
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop())
      mediaStreamRef.current = null
      setAudioError(
        error instanceof Error
          ? `Could not access your microphone: ${error.message}`
          : "Could not access your microphone. Check its permission and try again.",
      )
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop()
    }
  }

  const readBlobAsDataUrl = (blob: Blob) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(blob)
    })

  const saveReflection = async () => {
    setSaving(true)
    setSaveError("")
    try {
      const photos = await Promise.all(
        images.map(async (image) => ({
          id: image.id,
          name: image.name,
          dataUrl: image.dataUrl,
        })),
      )
      await saveJournalProgressEntry({
        mode: audioBlob ? "voice" : "text",
        mood,
        energy: mood === "fatigued" ? 2 : 4,
        content: reflection,
        photos,
        ...(audioBlob
          ? { audioDataUrl: await readBlobAsDataUrl(audioBlob) }
          : {}),
      })
      onSave()
    } catch {
      setSaveError(
        "Your reflection could not be saved. Check that private browser storage is enabled and try again.",
      )
    } finally {
      setSaving(false)
    }
  }

  const addImages = async (files: FileList | null) => {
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

    const nextImages = await Promise.all(validFiles.map(async (file) => {
      const url = URL.createObjectURL(file)
      imageUrlsRef.current.push(url)
      return {
        id: `${file.name}-${file.lastModified}-${createJournalId()}`,
        name: file.name,
        url,
        dataUrl: await readJournalImage(file),
      }
    })).catch((error) => {
      setImageError(error instanceof Error ? error.message : "Could not load this photo.")
      return [] as JournalImage[]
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
                className={`voice-record-button${recording ? " recording" : ""}`}
                onClick={() => (recording ? stopRecording() : void startRecording())}
                aria-pressed={recording}
                disabled={saving}
              >
                <img src={asset("3a3c0")} alt="" />
                {recording
                  ? `Stop · 0:${String(recordingSeconds).padStart(2, "0")} / 0:30`
                  : audioBlob
                    ? `Record again · 0:${String(recordingSeconds).padStart(2, "0")}`
                    : "Record voice · 0:30 max"}
                <img src={asset("8b22e")} alt="" />
              </button>
            </div>
          </div>
          {audioUrl && (
            <audio
              className="journal-voice-preview"
              controls
              src={audioUrl}
              aria-label="Recorded voice reflection"
            />
          )}
          {audioError && (
            <p className="journal-entry-error" role="alert">
              {audioError}
            </p>
          )}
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
            <button
              type="button"
              className="save-reflection"
              onClick={() => void saveReflection()}
              disabled={saving || recording}
            >
              <img src={asset("6ca72")} alt="" />
              {saving ? "Saving Reflection..." : "Save & Lock Reflection"}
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
          {saveError && (
            <p className="journal-entry-error" role="alert">
              {saveError}
            </p>
          )}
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
