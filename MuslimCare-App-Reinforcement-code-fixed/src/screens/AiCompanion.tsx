import { useMemo, useState } from "react"
import "./ai-companion.css"

const checkIns = [
  "How has your day been?",
  "How have you been feeling lately?",
  "Is everything alright today?",
  "Would a quiet moment help right now?",
]

function getOpeningMessage() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning. How are you feeling today?"
  if (hour < 18) return "How has your day been so far?"
  return "How are you feeling this evening?"
}

export default function AiCompanion() {
  const openingMessage = useMemo(getOpeningMessage, [])
  const [open, setOpen] = useState(true)
  const [message, setMessage] = useState(openingMessage)
  const [messageIndex, setMessageIndex] = useState(0)

  const showNextCheckIn = () => {
    const nextIndex = (messageIndex + 1) % checkIns.length
    setMessageIndex(nextIndex)
    setMessage(checkIns[nextIndex])
  }

  return (
    <aside className="ai-companion" aria-label="MuslimCare wellness companion">
      {open && (
        <div className="ai-companion-bubble" role="status" aria-live="polite">
          <div className="ai-companion-title">
            <span>
              <i />
              Care companion
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close companion message"
            >
              <i />
              <i />
            </button>
          </div>
          <p>{message}</p>
          <div className="ai-companion-replies">
            <button
              type="button"
              onClick={() =>
                setMessage(
                  "Alhamdulillah. Keep making space for what brings your heart ease.",
                )
              }
            >
              I’m doing well
            </button>
            <button
              type="button"
              onClick={() =>
                setMessage(
                  "I’m here with you. Take one gentle breath and move at your own pace.",
                )
              }
            >
              It’s been hard
            </button>
          </div>
          <button
            type="button"
            className="ai-companion-next"
            onClick={showNextCheckIn}
          >
            Ask me another check-in
          </button>
        </div>
      )}

      <button
        type="button"
        className="ai-pet-button"
        onClick={() => setOpen((value) => !value)}
        aria-label={
          open ? "Hide wellness companion" : "Open wellness companion"
        }
        aria-expanded={open}
      >
        <svg
          viewBox="0 0 64 64"
          role="img"
          aria-label="Friendly MuslimCare companion"
        >
          <path
            d="M15 25.5 12.8 13l11.1 6.1A23 23 0 0 1 32 17.6c2.8 0 5.5.5 8 1.5L51.2 13 49 25.6a22 22 0 1 1-34 0Z"
            fill="#0E6251"
          />
          <path
            d="m17.1 18.1 5.2 2.9-4.2 3.2-1-6.1ZM46.9 18.1 41.7 21l4.2 3.2 1-6.1Z"
            fill="#A7F1DB"
          />
          <path
            d="M20 34.5c2.4-5.2 6.4-7.8 12-7.8s9.6 2.6 12 7.8c-.8 9-4.8 13.5-12 13.5s-11.2-4.5-12-13.5Z"
            fill="#F8FAF9"
          />
          <circle cx="25.5" cy="34" r="2.2" fill="#00493B" />
          <circle cx="38.5" cy="34" r="2.2" fill="#00493B" />
          <path
            d="M28 40c1.2 1.3 2.5 2 4 2s2.8-.7 4-2"
            stroke="#00493B"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M32 35.5 34 38h-4l2-2.5Z" fill="#E9C349" />
          <path
            d="M27 23.8c1.5-1.4 3.2-2.1 5-2.1s3.5.7 5 2.1"
            stroke="#E9C349"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
        <span>AI</span>
      </button>
    </aside>
  )
}
