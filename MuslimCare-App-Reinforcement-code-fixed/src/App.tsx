import { useState } from "react"
import AiCompanion from "./screens/AiCompanion"
import Assess from "./screens/Assess"
import ChallengeDetails from "./screens/ChallengeDetails"
import Dashboard from "./screens/Dashboard"
import GrowthTree from "./screens/GrowthTree"
import Home from "./screens/Home"
import JournalDashboard from "./screens/JournalDashboard"
import Login from "./screens/Login"
import Programs from "./screens/Programs"
import Tracker from "./screens/Tracker"

export type MainSection = "home" | "assess" | "tracker" | "journal" | "programs"
type Screen = MainSection | "dashboard" | "challenge-details" | "growth-tree"

export default function App() {
  const [profileName, setProfileName] = useState<string | null>(null)
  const [screen, setScreen] = useState<Screen>("home")

  if (profileName === null) {
    return <Login onContinue={setProfileName} />
  }

  const navigate = (nextScreen: Screen) => {
    setScreen(nextScreen)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  let activeScreen

  if (screen === "challenge-details") {
    activeScreen = (
      <ChallengeDetails
        onBack={() => navigate("dashboard")}
        onStart={() => navigate("tracker")}
      />
    )
  } else if (screen === "journal") {
    activeScreen = (
      <JournalDashboard
        onNavigate={(destination) => navigate(destination)}
        onOpenGrowthTree={() => navigate("growth-tree")}
      />
    )
  } else if (screen === "growth-tree") {
    activeScreen = (
      <GrowthTree
        onBack={() => navigate("journal")}
        onNavigate={(destination) => navigate(destination)}
      />
    )
  } else if (screen === "dashboard") {
    activeScreen = (
      <Dashboard
        onOpenChallenge={() => navigate("challenge-details")}
        onNavigate={(destination) => navigate(destination)}
      />
    )
  } else if (screen === "tracker") {
    activeScreen = (
      <Tracker
        onStartNew={() => navigate("dashboard")}
        onNavigate={(destination) => navigate(destination)}
        profileName={profileName}
        onSignOut={() => {
          setProfileName(null)
          navigate("home")
        }}
      />
    )
  } else if (screen === "assess") {
    activeScreen = (
      <Assess
        name={profileName}
        onNavigate={(destination) => navigate(destination)}
        onOpenCategories={() => navigate("dashboard")}
      />
    )
  } else if (screen === "programs") {
    activeScreen = (
      <Programs onNavigate={(destination) => navigate(destination)} />
    )
  } else {
    activeScreen = (
      <Home
        name={profileName}
        onNavigate={(destination) => navigate(destination)}
        onOpenGrowthTree={() => navigate("growth-tree")}
      />
    )
  }

  return (
    <>
      {activeScreen}
      <AiCompanion />
    </>
  )
}
