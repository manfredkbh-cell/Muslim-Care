export const createJournalId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }
  return `journal-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

// Resize phone photos before storing them in IndexedDB so a few large camera
// images do not exhaust the browser's per-site storage quota.
export const readJournalImage = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const sourceUrl = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(sourceUrl)
      const longestSide = Math.max(image.naturalWidth, image.naturalHeight)
      const scale = Math.min(1, 1600 / longestSide)
      const canvas = document.createElement("canvas")
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      const context = canvas.getContext("2d")
      if (!context) {
        reject(new Error("Could not prepare this image for your journal."))
        return
      }
      context.fillStyle = "#fff"
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      try {
        resolve(canvas.toDataURL("image/jpeg", 0.82))
      } catch (error) {
        reject(error)
      }
    }
    image.onerror = () => {
      URL.revokeObjectURL(sourceUrl)
      reject(new Error("This photo format is not supported. Choose a JPEG or PNG photo."))
    }
    image.src = sourceUrl
  })
