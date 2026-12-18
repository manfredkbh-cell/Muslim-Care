import { createJournalId } from "./journalMedia"

export type EncouragementSticker = {
  id: string
  name: string
  message: string
  icon: string
  tone: "mint" | "gold" | "green" | "soft"
}

export type CollectedSticker = EncouragementSticker & { count: number }

export const encouragementStickers: EncouragementSticker[] = [
  {
    id: "gentle-beginning",
    name: "Gentle Beginning",
    message: "Showing up for yourself is meaningful progress.",
    icon: "900f6",
    tone: "mint",
  },
  {
    id: "honest-heart",
    name: "Honest Heart",
    message: "Your honest reflection helps your inner garden grow.",
    icon: "53704",
    tone: "gold",
  },
  {
    id: "steady-soul",
    name: "Steady Soul",
    message: "Small, consistent steps can become strong roots.",
    icon: "6ae7a",
    tone: "green",
  },
  {
    id: "mindful-moment",
    name: "Mindful Moment",
    message: "You made space to notice what your heart needs.",
    icon: "060a6",
    tone: "soft",
  },
]

export const getStickerForSequence = (sequence: number) =>
  encouragementStickers[
    (Math.max(sequence, 1) - 1) % encouragementStickers.length
  ]

type RewardArchiveEntry = {
  id: string
  createdAt: string
  status: "saved" | "draft"
  rewardId?: string
}

export type JournalProgressEntry = {
  mode: "text" | "voice"
  mood: string
  energy: number
  content: string
  photos: { id: string; name: string; dataUrl: string }[]
  audioDataUrl?: string
}

export type StickerProgress = {
  totalEntries: number
  todayEntries: number
  latestSticker: EncouragementSticker | null
  stickers: CollectedSticker[]
}

const databaseName = "muslimcare-journal"
const storeName = "entries"

const openDatabase = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(storeName)) {
        database.createObjectStore(storeName, { keyPath: "id" })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

export const saveJournalProgressEntry = async (
  entry: JournalProgressEntry,
) => {
  const database = await openDatabase()
  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(storeName, "readwrite")
    const store = transaction.objectStore(storeName)
    const request = store.getAll()

    request.onsuccess = () => {
      const savedCount = (request.result as RewardArchiveEntry[]).filter(
        (savedEntry) => savedEntry.status === "saved",
      ).length
      const reward = getStickerForSequence(savedCount + 1)

      store.put({
        ...entry,
        id: createJournalId(),
        createdAt: new Date().toISOString(),
        status: "saved",
        rewardId: reward.id,
        analysis: {
          level: "steady",
          title: "Thank you for checking in",
          summary: "Your reflection has been saved to your private journal.",
          encouragement: "Keep making space for honest reflection.",
          signals: [],
        },
      })
    }

    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error)
    }
  })
}

export const loadStickerProgress = async (): Promise<StickerProgress> => {
  const database = await openDatabase()
  const entries = await new Promise<RewardArchiveEntry[]>((resolve, reject) => {
    const transaction = database.transaction(storeName, "readonly")
    const request = transaction.objectStore(storeName).getAll()
    request.onsuccess = () => resolve(request.result as RewardArchiveEntry[])
    request.onerror = () => reject(request.error)
    transaction.oncomplete = () => database.close()
  })
  const savedEntries = entries
    .filter((entry) => entry.status === "saved")
    .sort(
      (first, second) =>
        new Date(first.createdAt).getTime() -
        new Date(second.createdAt).getTime(),
    )
  const rewardIds = savedEntries.map(
    (entry, index) => entry.rewardId ?? getStickerForSequence(index + 1).id,
  )
  const now = new Date()
  const todayEntries = savedEntries.filter((entry) => {
    const entryDate = new Date(entry.createdAt)
    return (
      entryDate.getFullYear() === now.getFullYear() &&
      entryDate.getMonth() === now.getMonth() &&
      entryDate.getDate() === now.getDate()
    )
  }).length

  return {
    totalEntries: savedEntries.length,
    todayEntries,
    latestSticker:
      savedEntries.length > 0
        ? (encouragementStickers.find(
            (sticker) => sticker.id === rewardIds.at(-1),
          ) ?? getStickerForSequence(savedEntries.length))
        : null,
    stickers: encouragementStickers.map((sticker) => ({
      ...sticker,
      count: rewardIds.filter((id) => id === sticker.id).length,
    })),
  }
}

