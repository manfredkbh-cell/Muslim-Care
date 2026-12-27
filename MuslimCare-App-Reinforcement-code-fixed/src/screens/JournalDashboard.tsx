import { useEffect, useRef, useState } from "react"
import type { MainSection } from "../App"
import {
  getStickerForSequence,
  type EncouragementSticker,
} from "../lib/journalRewards"
import { createJournalId, readJournalImage } from "../lib/journalMedia"
import { PrimaryNav } from "./AppChrome"
import "./journal-dashboard.css"

const asset = (name: string, extension = "svg") =>
  `/assets/${name}.${extension}`

type CaptureTab = "text" | "voice" | "photo"

type SpeechRecognitionResultLike = {
  isFinal: boolean
  0: { transcript: string }
}

type SpeechRecognitionEventLike = Event & {
  resultIndex: number
  results: ArrayLike<SpeechRecognitionResultLike>
}

type SpeechRecognitionLike = {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: Event & { error?: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
  }
}

const voiceBars = [11, 21, 15, 25, 17, 28, 22, 13, 20, 24, 17, 27, 11, 18, 14]
const maxImageSize = 10 * 1024 * 1024
const speechLanguages = [
  { code: "en-US", name: "English (US)" },
  { code: "en-GB", name: "English (UK)" },
  { code: "ar-SA", name: "Arabic" },
  { code: "ms-MY", name: "Malay" },
  { code: "id-ID", name: "Indonesian" },
  { code: "ur-PK", name: "Urdu" },
  { code: "bn-BD", name: "Bengali" },
  { code: "tr-TR", name: "Turkish" },
  { code: "fr-FR", name: "French" },
  { code: "es-ES", name: "Spanish" },
]

type ReflectionImage = {
  id: string
  name: string
  url: string
}

type WellnessLevel = "steady" | "support" | "urgent"

type WellnessAnalysis = {
  level: WellnessLevel
  title: string
  summary: string
  encouragement: string
  signals: string[]
}

type ArchivedPhoto = {
  id: string
  name: string
  dataUrl: string
}

type JournalArchiveEntry = {
  id: string
  createdAt: string
  mode: CaptureTab
  status: "saved" | "draft"
  mood: string
  energy: number
  content: string
  photos: ArchivedPhoto[]
  audioDataUrl?: string
  audioBlob?: Blob
  analysis: WellnessAnalysis
  rewardId?: string
}

const archiveDatabaseName = "muslimcare-journal"
const archiveStoreName = "entries"

const openArchiveDatabase = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(archiveDatabaseName, 1)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(archiveStoreName)) {
        database.createObjectStore(archiveStoreName, { keyPath: "id" })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

const loadArchiveEntries = async () => {
  const database = await openArchiveDatabase()
  return new Promise<JournalArchiveEntry[]>((resolve, reject) => {
    const transaction = database.transaction(archiveStoreName, "readonly")
    const request = transaction.objectStore(archiveStoreName).getAll()
    request.onsuccess = () => {
      const entries = (request.result as JournalArchiveEntry[]).map(
        (entry) => ({
          ...entry,
          analysis: analyzeWellness(entry.content, entry.mood, entry.energy),
        }),
      )
      resolve(
        entries.sort(
          (first, second) =>
            new Date(second.createdAt).getTime() -
            new Date(first.createdAt).getTime(),
        ),
      )
    }
    request.onerror = () => reject(request.error)
    transaction.oncomplete = () => database.close()
  })
}

const storeArchiveEntry = async (entry: JournalArchiveEntry) => {
  const database = await openArchiveDatabase()
  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(archiveStoreName, "readwrite")
    transaction.objectStore(archiveStoreName).put(entry)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error)
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error("The journal entry transaction was aborted."))
    }
  })
}

const removeArchiveEntry = async (id: string) => {
  const database = await openArchiveDatabase()
  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(archiveStoreName, "readwrite")
    transaction.objectStore(archiveStoreName).delete(id)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => reject(transaction.error)
  })
}

const getEntryDayLabel = (createdAt: string) => {
  const entryDate = new Date(createdAt)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  const isSameDay = (first: Date, second: Date) =>
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()

  if (isSameDay(entryDate, today)) return "Today"
  if (isSameDay(entryDate, yesterday)) return "Yesterday"
  return new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(entryDate)
}

const containsPhrase = (content: string, phrase: string) => {
  const escapedPhrase = phrase
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\s+/g, "\\s+")
  return new RegExp(`(^|[^a-z])${escapedPhrase}(?=$|[^a-z])`, "i").test(
    content,
  )
}

const analyzeWellness = (
  content: string,
  selectedMood: string,
  selectedEnergy: number,
): WellnessAnalysis => {
  const normalized = content.toLowerCase().replace(/[’‘]/g, "'")
  const urgentPhrases = [
    "kill myself",
    "take my own life",
    "take my life",
    "end my life",
    "end it all",
    "suicide",
    "suicidal",
    "self harm",
    "self-harm",
    "selfharm",
    "hurt myself",
    "harm myself",
    "cut myself",
    "die",
    "died",
    "want to die",
    "wish i was dead",
    "wish i were dead",
    "better off dead",
    "no reason to live",
    "don't want to live",
    "do not want to live",
    "can't go on",
    "cannot go on",
    "not safe",
  ]
  const supportPhrases = [
    "hopeless",
    "worthless",
    "can't cope",
    "cannot cope",
    "overwhelmed",
    "panic",
    "depressed",
    "very anxious",
    "alone",
    "exhausted",
    "dying",
    "death",
    "dead",
    "self injury",
    "self-injury",
  ]
  const urgentSignals = urgentPhrases.filter((phrase) =>
    containsPhrase(normalized, phrase),
  )
  const supportSignals = supportPhrases.filter((phrase) =>
    containsPhrase(normalized, phrase),
  )

  if (urgentSignals.length > 0) {
    return {
      level: "urgent",
      title: "Please reach out for immediate support",
      summary:
        "Some words in this entry may point to immediate safety concerns. This automated check cannot assess your safety or provide a diagnosis.",
      encouragement:
        "You deserve support and do not have to carry this alone. Contact emergency services now if you may act on these thoughts, or ask someone you trust to stay with you.",
      signals: ["Language suggesting immediate distress"],
    }
  }

  if (
    supportSignals.length > 0 ||
    selectedEnergy <= 2 ||
    selectedMood === "Fatigued"
  ) {
    const signals = [
      ...(supportSignals.length > 0 ? ["Words associated with distress"] : []),
      ...(selectedEnergy <= 2 ? ["Low reported energy"] : []),
      ...(selectedMood === "Fatigued" ? ["Fatigued heart state"] : []),
    ]
    return {
      level: "support",
      title: "Extra support may be helpful",
      summary:
        "This entry includes signals that can accompany a difficult period. It does not mean anything is wrong with you, and this simulated check is not a clinical assessment.",
      encouragement:
        "Be gentle with yourself today. Consider sharing how you feel with someone you trust and arranging a conversation with a qualified therapist or your GP.",
      signals,
    }
  }

  return {
    level: "steady",
    title: "Your reflection appears steady",
    summary:
      "No clear high-distress signals were found in this entry. This is only a simulated check and cannot determine your mental-health status.",
    encouragement:
      "Keep noticing your emotions, energy, and patterns with compassion. Reaching out for support is always welcome, even when things feel manageable.",
    signals: ["No high-distress signals detected"],
  }
}

export default function JournalDashboard({
  onNavigate,
  onOpenGrowthTree,
}: {
  onNavigate: (destination: MainSection) => void
  onOpenGrowthTree?: () => void
}) {
  const [activeTab, setActiveTab] = useState<CaptureTab>("text")
  const [activeJournalShortcut, setActiveJournalShortcut] = useState<
    CaptureTab | "progress"
  >("text")
  const [breathingDone, setBreathingDone] = useState(true)
  const [adhkarDone, setAdhkarDone] = useState(true)
  const [verseDone, setVerseDone] = useState(false)
  const [mood, setMood] = useState("Alhamdulillah")
  const [energy, setEnergy] = useState(4)
  const [reflection, setReflection] = useState("")
  const [voiceRecording, setVoiceRecording] = useState(false)
  const [voiceSeconds, setVoiceSeconds] = useState(0)
  const [voiceAudioBlob, setVoiceAudioBlob] = useState<Blob | null>(null)
  const [voiceAudioUrl, setVoiceAudioUrl] = useState("")
  const [voiceError, setVoiceError] = useState("")
  const [speechLanguage, setSpeechLanguage] = useState("en-US")
  const [isMobileVoiceMode, setIsMobileVoiceMode] = useState(() =>
    window.matchMedia("(max-width: 600px)").matches,
  )
  const [voiceInputMode, setVoiceInputMode] = useState<
    "speech" | "recording" | null
  >(null)
  const [voiceTranscript, setVoiceTranscript] = useState("")
  const [voiceInterimTranscript, setVoiceInterimTranscript] = useState("")
  const [voiceTranscriptionStatus, setVoiceTranscriptionStatus] = useState<
    "idle" | "listening" | "unavailable" | "failed" | "complete"
  >("idle")
  const [saved, setSaved] = useState(false)
  const [saveInProgress, setSaveInProgress] = useState(false)
  const [drafted, setDrafted] = useState(false)
  const [showNotice, setShowNotice] = useState(false)
  const [images, setImages] = useState<ReflectionImage[]>([])
  const [imageError, setImageError] = useState("")
  const [archive, setArchive] = useState<JournalArchiveEntry[]>([])
  const [archiveError, setArchiveError] = useState("")
  const [archiveLoading, setArchiveLoading] = useState(true)
  const [archiveOpen, setArchiveOpen] = useState(true)
  const [archivedAudioUrls, setArchivedAudioUrls] = useState<
    Record<string, string>
  >({})
  const [rewardNotice, setRewardNotice] = useState<EncouragementSticker | null>(
    null,
  )
  const imageInputRef = useRef<HTMLInputElement>(null)
  const voiceRecorderRef = useRef<MediaRecorder | null>(null)
  const voiceStreamRef = useRef<MediaStream | null>(null)
  const voiceAudioUrlRef = useRef("")
  const voiceStartedAtRef = useRef(0)
  const speechRecognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const speechOnlyModeRef = useRef(false)

  useEffect(() => {
    const urls: Record<string, string> = {}
    archive.forEach((entry) => {
      if (entry.audioBlob) urls[entry.id] = URL.createObjectURL(entry.audioBlob)
    })
    setArchivedAudioUrls(urls)
    return () => {
      Object.values(urls).forEach((url) => URL.revokeObjectURL(url))
    }
  }, [archive])

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 600px)")
    const updateMobileMode = () => setIsMobileVoiceMode(mobileQuery.matches)
    mobileQuery.addEventListener("change", updateMobileMode)
    return () => mobileQuery.removeEventListener("change", updateMobileMode)
  }, [])

  useEffect(() => {
    void loadArchiveEntries()
      .then(setArchive)
      .catch(() =>
        setArchiveError(
          "The private archive is unavailable in this browser session.",
        ),
      )
      .finally(() => setArchiveLoading(false))
  }, [])

  useEffect(() => {
    if (!voiceRecording) return
    const timer = window.setInterval(() => {
      setVoiceSeconds(Math.floor((Date.now() - voiceStartedAtRef.current) / 1000))
    }, 250)
    return () => window.clearInterval(timer)
  }, [voiceRecording])

  useEffect(() => () => {
    if (voiceRecorderRef.current?.state === "recording") voiceRecorderRef.current.stop()
    if (speechRecognitionRef.current) speechRecognitionRef.current.stop()
    voiceStreamRef.current?.getTracks().forEach((track) => track.stop())
    if (voiceAudioUrlRef.current) URL.revokeObjectURL(voiceAudioUrlRef.current)
  }, [])

  const stopVoiceRecording = () => {
    const speechOnly = speechOnlyModeRef.current
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stop()
      speechRecognitionRef.current = null
    }
    speechOnlyModeRef.current = false
    if (speechOnly) setVoiceRecording(false)
    setVoiceInterimTranscript("")
    setVoiceTranscriptionStatus((status) =>
      status === "listening" || status === "idle" ? "complete" : status,
    )
    if (voiceRecorderRef.current?.state === "recording") voiceRecorderRef.current.stop()
  }

  const startSpeechRecognition = (speechOnly: boolean) => {
    const SpeechRecognitionApi =
      window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognitionApi) {
      setVoiceError(
        "Speech recognition is not supported in this browser. Try a current version of Chrome.",
      )
      setVoiceTranscriptionStatus("unavailable")
      return false
    }

    try {
      const recognition = new SpeechRecognitionApi()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = speechLanguage
      recognition.onresult = (event) => {
        let interim = ""
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const result = event.results[index]
          const transcript = result[0]?.transcript?.trim() || ""
          if (result.isFinal) {
            setVoiceTranscript((current) =>
              `${current}${current && transcript ? " " : ""}${transcript}`,
            )
          } else {
            interim += `${transcript} `
          }
        }
        setVoiceInterimTranscript(interim.trim())
      }
      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setVoiceError(
            "Speech recognition microphone access was blocked. Allow microphone access for this site and try again.",
          )
          setVoiceTranscriptionStatus("failed")
          speechRecognitionRef.current = null
          if (speechOnly) {
            speechOnlyModeRef.current = false
            setVoiceRecording(false)
          }
        } else if (event.error !== "no-speech" && event.error !== "aborted") {
          setVoiceError(
            event.error === "network"
              ? "Speech recognition needs an internet connection."
              : "Speech recognition stopped unexpectedly. Please try again.",
          )
          setVoiceTranscriptionStatus("failed")
          speechRecognitionRef.current = null
          if (speechOnly) {
            speechOnlyModeRef.current = false
            setVoiceRecording(false)
          }
        }
      }
      recognition.onend = () => {
        setVoiceInterimTranscript("")
        if (
          speechRecognitionRef.current === recognition &&
          (speechOnlyModeRef.current ||
            voiceRecorderRef.current?.state === "recording")
        ) {
          window.setTimeout(() => {
            if (
              speechRecognitionRef.current === recognition &&
              (speechOnlyModeRef.current ||
                voiceRecorderRef.current?.state === "recording")
            ) {
              try {
                recognition.start()
              } catch {
                speechRecognitionRef.current = null
                setVoiceError("Speech recognition stopped. Please start it again.")
                setVoiceTranscriptionStatus("failed")
                if (speechOnlyModeRef.current) {
                  speechOnlyModeRef.current = false
                  setVoiceRecording(false)
                }
              }
            }
          }, 250)
        }
      }
      speechRecognitionRef.current = recognition
      recognition.start()
      setVoiceTranscriptionStatus("listening")
      return true
    } catch {
      speechRecognitionRef.current = null
      setVoiceError(
        "Speech recognition could not start. Check microphone permission and try again.",
      )
      setVoiceTranscriptionStatus("failed")
      return false
    }
  }

  const startVoiceRecording = async () => {
    setVoiceError("")
    const speechOnly = isMobileVoiceMode

    if (speechOnly) {
      setVoiceInputMode("speech")
      setVoiceTranscript("")
      setVoiceInterimTranscript("")
      setVoiceTranscriptionStatus("idle")
      setVoiceAudioBlob(null)
      if (voiceAudioUrlRef.current) URL.revokeObjectURL(voiceAudioUrlRef.current)
      voiceAudioUrlRef.current = ""
      setVoiceAudioUrl("")
      speechOnlyModeRef.current = true
      voiceStartedAtRef.current = Date.now()
      setVoiceSeconds(0)
      if (startSpeechRecognition(true)) setVoiceRecording(true)
      else speechOnlyModeRef.current = false
      return
    }

    speechOnlyModeRef.current = false
    if (!window.isSecureContext) {
      setVoiceError("Chrome requires an HTTPS connection (or localhost) to use your microphone. Open the secure app address and allow microphone access.")
      return
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setVoiceError("This browser does not support microphone recording. Update Chrome and try again.")
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      voiceStreamRef.current = stream
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]
        .find((type) => MediaRecorder.isTypeSupported(type))
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      const chunks: Blob[] = []
      recorder.ondataavailable = (event) => { if (event.data.size > 0) chunks.push(event.data) }
      recorder.onstop = () => {
        if (speechRecognitionRef.current) {
          speechRecognitionRef.current.stop()
          speechRecognitionRef.current = null
        }
        setVoiceInterimTranscript("")
        setVoiceTranscriptionStatus((status) =>
          status === "listening" || status === "idle" ? "complete" : status,
        )
        stream.getTracks().forEach((track) => track.stop())
        voiceStreamRef.current = null
        setVoiceRecording(false)
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" })
        if (!blob.size) {
          setVoiceError("No audio was captured. Check microphone permission and try again.")
          return
        }
        if (voiceAudioUrlRef.current) URL.revokeObjectURL(voiceAudioUrlRef.current)
        voiceAudioUrlRef.current = URL.createObjectURL(blob)
        setVoiceAudioUrl(voiceAudioUrlRef.current)
        setVoiceAudioBlob(blob)
      }
      recorder.start(250)
      voiceRecorderRef.current = recorder
      setVoiceInputMode("recording")
      setVoiceTranscript("")
      setVoiceInterimTranscript("")
      setVoiceTranscriptionStatus("idle")
      setVoiceAudioBlob(null)
      if (voiceAudioUrlRef.current) URL.revokeObjectURL(voiceAudioUrlRef.current)
      voiceAudioUrlRef.current = ""
      setVoiceAudioUrl("")
      startSpeechRecognition(false)
      voiceStartedAtRef.current = Date.now()
      setVoiceSeconds(0)
      setVoiceRecording(true)
    } catch (error) {
      voiceStreamRef.current?.getTracks().forEach((track) => track.stop())
      voiceStreamRef.current = null
      const errorName = error instanceof DOMException ? error.name : ""
      setVoiceError(
        errorName === "NotAllowedError" || errorName === "SecurityError"
          ? "Chrome blocked microphone access. Allow the microphone for this site in the address-bar permissions, then try again."
          : errorName === "NotFoundError"
            ? "No microphone was found on this device."
            : "Could not start microphone recording. Check the site permission and try again.",
      )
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

    const nextImages = await Promise.all(
      validFiles.map(async (file) => ({
        id: `${file.name}-${file.lastModified}-${createJournalId()}`,
        name: file.name,
        url: await readJournalImage(file),
      })),
    ).catch((error) => {
      setImageError(error instanceof Error ? error.message : "Could not load this photo.")
      return [] as ReflectionImage[]
    })

    setImages((current) => [...current, ...nextImages])
    if (imageInputRef.current) imageInputRef.current.value = ""
  }

  const removeImage = (image: ReflectionImage) => {
    setImages((current) => current.filter((item) => item.id !== image.id))
    setImageError("")
  }

  const saveEntry = async (status: "saved" | "draft") => {
    setSaveInProgress(true)
    setArchiveError("")
    const content =
      activeTab === "voice"
        ? voiceTranscript.trim() || "Voice journal entry"
        : activeTab === "text"
          ? reflection
          : ""
    const savedEntryCount = archive.filter(
      (archiveEntry) => archiveEntry.status === "saved",
    ).length
    const reward =
      status === "saved" ? getStickerForSequence(savedEntryCount + 1) : null
    const entry: JournalArchiveEntry = {
      id: createJournalId(),
      createdAt: new Date().toISOString(),
      mode: activeTab,
      status,
      mood,
      energy,
      content,
      photos: images.map((image) => ({
        id: image.id,
        name: image.name,
        dataUrl: image.url,
      })),
      ...(activeTab === "voice" && voiceAudioBlob
        ? { audioBlob: voiceAudioBlob }
        : {}),
      analysis: analyzeWellness(content, mood, energy),
      rewardId: reward?.id,
    }

    try {
      await storeArchiveEntry(entry)
      setArchive((current) => [entry, ...current])
      setArchiveError("")
      setSaved(status === "saved")
      setDrafted(status === "draft")
      setRewardNotice(reward)
    } catch {
      setArchiveError(
        "This entry could not be saved. Check that private browser storage is enabled and try again.",
      )
    } finally {
      setSaveInProgress(false)
    }
  }

  const deleteEntry = async (id: string) => {
    try {
      await removeArchiveEntry(id)
      setArchive((current) => current.filter((entry) => entry.id !== id))
      setArchiveError("")
    } catch {
      setArchiveError("This entry could not be removed. Please try again.")
    }
  }

  const wordCount = reflection.trim()
    ? reflection.trim().split(/\s+/).length
    : 0
  const savedArchive = archive.filter((entry) => entry.status === "saved")
  const journalTreeLevel = Math.min(Math.floor((savedArchive.length * 15) / 125) + 1, 7)
  const todaySavedCount = savedArchive.filter(
    (entry) => getEntryDayLabel(entry.createdAt) === "Today",
  ).length
  const journalingDays = new Set(
    savedArchive.map((entry) => new Date(entry.createdAt).toDateString()),
  ).size
  const typeCounts = (["text", "voice", "photo"] as CaptureTab[]).map(
    (type) => ({
      type,
      count: savedArchive.filter((entry) => entry.mode === type).length,
    }),
  )
  const dailyProgress = Math.min((todaySavedCount / 3) * 100, 100)
  const speechOnlyInput =
    voiceInputMode === "speech" ||
    (voiceInputMode === null && isMobileVoiceMode)
  const voiceSaveBlocked =
    voiceRecording ||
    (speechOnlyInput ? !voiceTranscript.trim() : !voiceAudioBlob)
  const selectCaptureTab = (tab: CaptureTab) => {
    setActiveTab(tab)
    setActiveJournalShortcut(tab)
    setSaved(false)
    setDrafted(false)
    setRewardNotice(null)
    if (activeJournalShortcut === "progress") {
      window.setTimeout(
        () =>
          document
            .getElementById("journal-composer")
            ?.scrollIntoView({ behavior: "smooth", block: "start" }),
        50,
      )
    }
  }
  const openJournalProgress = () => {
    setActiveJournalShortcut("progress")
    setArchiveOpen(true)
    window.setTimeout(
      () =>
        document
          .getElementById("journal-archive-panel")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      50,
    )
  }
  const toggleJournalArchive = () => {
    const nextValue = !archiveOpen
    setArchiveOpen(nextValue)
    setActiveJournalShortcut(nextValue ? "progress" : activeTab)
  }

  return (
    <div className="journal-dashboard">
      <header className="jd-header">
        <div className="jd-brand-col">
          <div className="jd-brand-title">
            <img src={asset("c5465")} alt="" />
            <strong>MuslimCare • Journal</strong>
          </div>
        </div>
        <div className="jd-header-actions">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => setShowNotice((value) => !value)}
          >
            <img src={asset("4980d")} alt="" />
          </button>
          <button type="button" className="jd-avatar" aria-label="Open profile">
            <img src={asset("59e02")} alt="" />
          </button>
          {showNotice && (
            <div className="jd-notice">
              Your evening adhkar is scheduled for Maghrib.
            </div>
          )}
        </div>
      </header>

      <main className="jd-main">
        <section className="jd-intro">
          <h1>Well-being Journal</h1>
          <p>
            Track your daily inner growth and healing in a calm, focused space.
          </p>
          <div className="jd-context-bar">
            <span className="jd-date-pill">
              <img src={asset("5540d")} alt="" />
              Friday, 24 Oct • Post-Asr
            </span>
          </div>
        </section>

        <section className="composer-card" id="journal-composer">
          <div className="daily-muhasabah-prompt">
            <img src={asset("1869b")} alt="" />
            <div>
              <strong>DAILY MUHASABAH</strong>
              <p>
                Where did you perceive ease or divine mercy amidst your routine
                today?
              </p>
            </div>
          </div>

          {activeTab === "text" && (
            <div className="composer-text-pane">
              <textarea
                value={reflection}
                onChange={(event) => {
                  setReflection(event.target.value)
                  setSaved(false)
                  setDrafted(false)
                }}
                aria-label="Daily reflection"
              />
              <div className="composer-text-meta">
                <span>{wordCount} words</span>
                <span>
                  <img src={asset("712bb")} alt="" />
                  End-to-end Encrypted
                </span>
              </div>
            </div>
          )}

          {activeTab === "voice" && (
            <div className="composer-voice-pane">
              <div className="voice-capture" aria-label="Voice journal recording">
                <div className="voice-capture-head">
                  <span>
                    {voiceRecording && <i />}
                    <strong>
                      {voiceRecording
                        ? speechOnlyInput
                          ? "Listening for your reflection"
                          : "Recording from your microphone"
                        : voiceAudioUrl
                          ? "Recording ready to save"
                          : voiceTranscript
                            ? "Speech ready to save"
                            : "Voice input is off"}
                    </strong>
                  </span>
                  <em>{String(Math.floor(voiceSeconds / 60)).padStart(2, "0")}:{String(voiceSeconds % 60).padStart(2, "0")}</em>
                </div>
                <label className="voice-language-picker">
                  <span>Speech language</span>
                  <select
                    value={speechLanguage}
                    onChange={(event) => setSpeechLanguage(event.target.value)}
                    disabled={voiceRecording}
                  >
                    {speechLanguages.map((language) => (
                      <option key={language.code} value={language.code}>
                        {language.name}
                      </option>
                    ))}
                  </select>
                </label>
                {voiceRecording && !speechOnlyInput && (
                  <div className="voice-wave" aria-hidden="true">
                    {voiceBars.map((height, index) => (
                      <i key={index} style={{ height }} />
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  className={`voice-restart-btn${voiceRecording ? " is-recording" : ""}`}
                  onClick={() => voiceRecording ? stopVoiceRecording() : void startVoiceRecording()}
                  aria-pressed={voiceRecording}
                >
                  <img src={asset(voiceRecording ? "d17f4" : "81615")} alt="" />
                  {speechOnlyInput
                    ? voiceRecording
                      ? "Stop listening"
                      : voiceTranscript
                        ? "Speak again"
                        : "Start speaking"
                    : voiceRecording
                      ? "Stop recording"
                      : voiceAudioUrl
                        ? "Record again"
                        : "Tap to start recording"}
                </button>
                {(voiceRecording ||
                  voiceTranscript ||
                  voiceInterimTranscript ||
                  voiceTranscriptionStatus !== "idle") && (
                  <div className="voice-transcript-preview" aria-live="polite">
                    <small>
                      {speechOnlyInput ? "SPEECH RECOGNITION" : "LIVE TRANSCRIPTION"}
                    </small>
                    <p>
                      {voiceTranscript || voiceInterimTranscript ? (
                        <span className="live-transcript">
                          {voiceTranscript}
                          {voiceTranscript && voiceInterimTranscript ? " " : ""}
                          {voiceInterimTranscript}
                          {voiceRecording && <i aria-hidden="true" />}
                        </span>
                      ) : voiceTranscriptionStatus === "complete" ? (
                        "No words were detected. Try recording again and speak clearly."
                      ) : voiceTranscriptionStatus === "listening" ? (
                        "Listening for speech…"
                      ) : voiceTranscriptionStatus === "unavailable" ? (
                        "Speech-to-text is not supported by this browser."
                      ) : (
                        "Speech-to-text could not start."
                      )}
                    </p>
                  </div>
                )}
                {voiceAudioUrl && <audio className="journal-voice-preview" controls src={voiceAudioUrl} aria-label="Recorded voice reflection" />}
                {voiceError && <p className="archive-error" role="alert">{voiceError}</p>}
                {!voiceRecording && !voiceAudioUrl && !voiceTranscript && (
                  <p className="voice-help">
                    {speechOnlyInput
                      ? "Tap Start speaking to turn your speech into journal text."
                      : "Your microphone will only be used after you tap the button."}
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === "photo" && (
            <div className="jd-image-attachments">
              <div className="jd-image-heading">
                <span>
                  <img src="/assets/journal-add-image.svg" alt="" />
                  <span>
                    <strong>Add images to this reflection</strong>
                    <small>
                      {images.length
                        ? `${images.length} of 4 attached`
                        : "Photos stay with your private journal entry"}
                    </small>
                  </span>
                </span>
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
                  onChange={(event) => void addImages(event.target.files)}
                  aria-label="Choose reflection images"
                />
              </div>
              {images.length > 0 && (
                <div className="jd-image-grid">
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
                <p className="jd-image-error" role="alert">
                  {imageError}
                </p>
              )}
            </div>
          )}

          <div className="linked-badges-block">
            <span>Linked to Today&apos;s Practices:</span>
            <div>
              <span className="linked-badge-green">
                <img src={asset("3d9df")} alt="" />
                Box Breathing (8m completed)
              </span>
              <span className="linked-badge-gold">
                <img src={asset("62bc5")} alt="" />
                Morning Adhkar (Done)
              </span>
              <span className="linked-badge-green">
                <img src={asset("3d9df")} alt="" />
                Daily Verse — Surah Ar-Ra&apos;d (13:28)
              </span>
            </div>
          </div>

          <button
            type="button"
            className="sync-button"
            onClick={() => void saveEntry("saved")}
            disabled={saveInProgress || (activeTab === "voice" && voiceSaveBlocked)}
          >
            <img src={asset("bc582")} alt="" />
            {saveInProgress ? "Saving Journal Entry…" : saved ? "Saved ✓ · Save again" : "Save Journal Entry"}
          </button>
          <button
            type="button"
            className="save-draft"
            onClick={() => void saveEntry("draft")}
            disabled={saveInProgress || voiceRecording}
          >
            {drafted ? "Draft Saved" : "Save as Draft"}
          </button>
          {archiveError && <p className="archive-error" role="alert">{archiveError}</p>}
          {saved && !archiveError && <p className="journal-save-confirmation" role="status">Saved on this device. Find it in Journal Progress below.</p>}
          <button
            type="button"
            className="journal-progress-shortcut"
            onClick={openJournalProgress}
          >
            View saved journal progress ({savedArchive.length})
          </button>
          {rewardNotice && (
            <div className="journal-reward-notice" role="status">
              <span className={`reward-sticker ${rewardNotice.tone}`}>
                <img src={asset(rewardNotice.icon)} alt="" />
              </span>
              <span>
                <small>GROWTH TREE STICKER EARNED</small>
                <strong>{rewardNotice.name}</strong>
                <p>{rewardNotice.message}</p>
              </span>
              {onOpenGrowthTree && (
                <button type="button" onClick={onOpenGrowthTree}>
                  View tree
                </button>
              )}
            </div>
          )}
        </section>

        <section className="linked-practices-card">
          <div className="linked-practices-head">
            <div>
              <img src={asset("5d330")} alt="" />
              <h2>Today&apos;s Linked Practices</h2>
            </div>
            <span>Active</span>
          </div>
          <div className="linked-practices-list">
            <button
              type="button"
              onClick={() => setBreathingDone((value) => !value)}
            >
              <span className="practice-badge-icon green">
                <img src={asset("c37c6")} alt="" />
              </span>
              <span className="practice-row-copy">
                <strong>Guided Box Breathing</strong>
                <small>8 min • Calm: 2.0 → 4.5</small>
              </span>
              <img
                className={
                  breathingDone ? "practice-check done" : "practice-check"
                }
                src={asset("f9c84")}
                alt=""
              />
            </button>
            <button
              type="button"
              onClick={() => setAdhkarDone((value) => !value)}
            >
              <span className="practice-badge-icon gold">
                <img src={asset("6a810")} alt="" />
              </span>
              <span className="practice-row-copy">
                <strong>Morning &amp; Evening Adhkar</strong>
                <small>
                  {adhkarDone ? "100% completed today" : "Scheduled for today"}
                </small>
              </span>
              <img
                className={
                  adhkarDone ? "practice-check done" : "practice-check"
                }
                src={asset("f9c84")}
                alt=""
              />
            </button>
            <button
              type="button"
              onClick={() => setVerseDone((value) => !value)}
            >
              <span className="practice-badge-icon green">
                <img src={asset("3d9df")} alt="" />
              </span>
              <span className="practice-row-copy">
                <strong>Daily Verse</strong>
                <small>
                  “In the remembrance of Allah do hearts find rest.” — Surah Ar-Ra&apos;d (13:28)
                </small>
              </span>
              <img
                className={
                  verseDone ? "practice-check done" : "practice-check"
                }
                src={asset("f9c84")}
                alt=""
              />
            </button>
          </div>
        </section>

        <aside className="journal-affirmation">
          <img src={asset("3be82")} alt="" />
          <div>
            <blockquote>
              “Verily, in the remembrance of Allah do hearts find rest.”
            </blockquote>
            <small>— Surah Ar-Ra&apos;d (13:28)</small>
          </div>
        </aside>

        <button
          type="button"
          className="archive-spotlight-button"
          aria-expanded={archiveOpen}
          aria-controls="journal-archive-panel"
          onClick={toggleJournalArchive}
        >
          <span className="archive-spotlight-icon">
            <img src={asset("19a14")} alt="" />
          </span>
          <span className="archive-spotlight-copy">
            <small>YOUR REFLECTION JOURNEY</small>
            <strong>
              {archiveOpen ? "Close Journal Archive" : "Open Journal Progress"}
            </strong>
            <span>
              {archive.length
                ? `${archive.length} entries saved on this device`
                : "Your entries, insights, and Growth Tree rewards"}
            </span>
          </span>
          <span className="archive-spotlight-count">{archive.length}</span>
        </button>

        {onOpenGrowthTree && (
          <button
            type="button"
            className="jd-growth-tree-cta"
            onClick={onOpenGrowthTree}
          >
            <span className="jd-growth-tree-copy">
              <small>SPIRITUAL GROWTH</small>
              <strong>Open Growth Tree</strong>
              <span>Level {journalTreeLevel} • View your journal rewards</span>
            </span>
            <span className="jd-growth-tree-arrow">
              <img src={asset("900f6")} alt="" />
            </span>
          </button>
        )}

        {archiveOpen && (
          <section
            className="journal-archive"
            id="journal-archive-panel"
            aria-labelledby="archive-title"
          >
            <div className="archive-heading">
              <div>
                <span className="archive-eyebrow">
                  PRIVATE ON-DEVICE ARCHIVE
                </span>
                <h2 id="archive-title">Your Journal Journey</h2>
                <p>
                  Saved text, voice transcripts, and photos remain in this
                  browser.
                </p>
              </div>
              <span className="archive-count">{archive.length}</span>
            </div>

            <div className="archive-progress-overview">
              <div className="archive-progress-stats">
                <span>
                  <strong>{todaySavedCount}</strong>
                  <small>Saved today</small>
                </span>
                <span>
                  <strong>{savedArchive.length}</strong>
                  <small>Total saved</small>
                </span>
                <span>
                  <strong>{journalingDays}</strong>
                  <small>Journal days</small>
                </span>
              </div>
              <div className="archive-daily-progress">
                <div>
                  <strong>Today&apos;s reflection progress</strong>
                  <span>{todaySavedCount} of 3 gentle check-ins</span>
                </div>
                <div className="archive-progress-track" aria-hidden="true">
                  <i style={{ width: `${dailyProgress}%` }} />
                </div>
              </div>
              <div className="archive-type-summary">
                {typeCounts.map((item) => (
                  <span className={item.type} key={item.type}>
                    <strong>{item.count}</strong>
                    {item.type}
                  </span>
                ))}
              </div>
            </div>

            {archiveError && (
              <p className="archive-error" role="alert">
                {archiveError}
              </p>
            )}

            {archiveLoading ? (
              <p className="archive-empty">Opening your private archive…</p>
            ) : archive.length === 0 ? (
              <div className="archive-empty">
                <strong>Your saved reflections will appear here.</strong>
                <span>
                  Choose Text, Voice, or Photo above, then save an entry.
                </span>
              </div>
            ) : (
              <>
                <article
                  className={`wellness-check ${archive[0].analysis.level}`}
                >
                  <div className="wellness-check-title">
                    <span>SIMULATED AI WELL-BEING CHECK</span>
                    <small>Latest entry</small>
                  </div>
                  <h3>{archive[0].analysis.title}</h3>
                  <p>{archive[0].analysis.summary}</p>
                  <ul>
                    {archive[0].analysis.signals.map((signal) => (
                      <li key={signal}>{signal}</li>
                    ))}
                  </ul>
                  <blockquote>{archive[0].analysis.encouragement}</blockquote>
                  <p className="wellness-disclaimer">
                    Not medical advice or a diagnosis. A trained professional
                    can understand context that this automated check cannot.
                  </p>
                </article>

                {archive[0].analysis.level !== "steady" && (
                  <section className="professional-support">
                    <div className="support-heading">
                      <span>PROFESSIONAL SUPPORT</span>
                      <h3>You deserve care from a real person</h3>
                      <p>
                        These starting points can help you find confidential,
                        qualified support.
                      </p>
                    </div>
                    {archive[0].analysis.level === "urgent" && (
                      <div className="urgent-support" role="alert">
                        <strong>If you may be in immediate danger</strong>
                        <p>
                          Call 999 or go to A&amp;E. In the UK and ROI, call
                          Samaritans free on <a href="tel:116123">116 123</a>.
                          If you are elsewhere, contact your local emergency or
                          crisis service.
                        </p>
                      </div>
                    )}
                    <div className="support-list">
                      <a
                        href="https://www.nhs.uk/service-search/mental-health/find-an-NHS-talking-therapies-service/"
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span className="support-number">01</span>
                        <span>
                          <strong>NHS Talking Therapies</strong>
                          <small>
                            Self-refer for anxiety, stress, or low mood in
                            England
                          </small>
                        </span>
                        <b aria-hidden="true">→</b>
                      </a>
                      <a
                        href="https://www.bacp.co.uk/search/Therapists"
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span className="support-number">02</span>
                        <span>
                          <strong>Find a qualified therapist</strong>
                          <small>
                            Search the BACP directory and ask about
                            faith-sensitive care
                          </small>
                        </span>
                        <b aria-hidden="true">→</b>
                      </a>
                      <div className="support-option">
                        <span className="support-number">03</span>
                        <span>
                          <strong>Your GP or primary-care clinician</strong>
                          <small>
                            Discuss how you have been feeling and request local
                            options
                          </small>
                        </span>
                      </div>
                    </div>
                  </section>
                )}

                <div className="archive-list">
                  {archive.map((entry) => (
                    <article className="archive-entry" key={entry.id}>
                      <div className="archive-entry-head">
                        <div>
                          <div className="archive-entry-labels">
                            <span className={`entry-mode ${entry.mode}`}>
                              {entry.mode} entry
                            </span>
                            <span className="entry-day">
                              {getEntryDayLabel(entry.createdAt)}
                            </span>
                            {entry.status === "draft" && (
                              <span className="entry-draft">Draft</span>
                            )}
                          </div>
                          <time dateTime={entry.createdAt}>
                            {new Intl.DateTimeFormat("en-GB", {
                              weekday: "long",
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }).format(new Date(entry.createdAt))}
                          </time>
                        </div>
                        <button
                          type="button"
                          className="archive-delete-button"
                          onClick={() => void deleteEntry(entry.id)}
                          aria-label={`Delete ${entry.mode} journal entry`}
                          title="Delete journal entry"
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M3 6h18M8 6V4h8v2m3 0-.9 14H5.9L5 6m4 4v7m6-7v7" />
                          </svg>
                        </button>
                      </div>
                      {entry.content && <p>{entry.content}</p>}
                      {(entry.audioDataUrl || archivedAudioUrls[entry.id]) && (
                        <audio
                          controls
                          src={entry.audioDataUrl || archivedAudioUrls[entry.id]}
                          aria-label="Recorded voice reflection"
                        />
                      )}
                      {entry.photos.length > 0 && (
                        <div className="archive-photo-grid">
                          {entry.photos.map((photo) => (
                            <img
                              src={photo.dataUrl}
                              alt={photo.name}
                              key={photo.id}
                            />
                          ))}
                        </div>
                      )}
                      <div className="archive-entry-meta">
                        <span>{entry.mood}</span>
                        <span>Energy {entry.energy}/5</span>
                        {entry.status === "saved" && <span>Saved</span>}
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
      </main>

      <nav className="jd-journal-nav" aria-label="Journal shortcuts">
        <button
          type="button"
          className={activeJournalShortcut === "text" ? "active" : ""}
          aria-pressed={activeJournalShortcut === "text"}
          onClick={() => selectCaptureTab("text")}
        >
          <img src={asset("97d13")} alt="" />
          <span>Text</span>
        </button>
        <button
          type="button"
          className={activeJournalShortcut === "voice" ? "active" : ""}
          aria-pressed={activeJournalShortcut === "voice"}
          onClick={() => selectCaptureTab("voice")}
        >
          <img src={asset("81615")} alt="" />
          <span>Voice</span>
        </button>
        <button
          type="button"
          className={activeJournalShortcut === "photo" ? "active" : ""}
          aria-pressed={activeJournalShortcut === "photo"}
          onClick={() => selectCaptureTab("photo")}
        >
          <img src="/assets/journal-add-image.svg" alt="" />
          <span>Photo</span>
        </button>
        <button
          type="button"
          className={activeJournalShortcut === "progress" ? "active" : ""}
          aria-pressed={activeJournalShortcut === "progress"}
          onClick={openJournalProgress}
        >
          <img src={asset("19a14")} alt="" />
          <span>Progress</span>
        </button>
      </nav>
      <PrimaryNav active="journal" onNavigate={onNavigate} />
    </div>
  )
}

