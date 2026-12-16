import { useState, type FormEvent } from "react"
import "./login.css"

export default function Login({
  onContinue,
}: {
  onContinue: (name: string) => void
}) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPassword("")
    onContinue(name.trim())
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <span aria-hidden="true">م</span>
          <strong>MuslimCare</strong>
        </div>
        <p className="login-eyebrow">A PRIVATE SPACE TO GROW</p>
        <h1 id="login-title">Welcome</h1>
        <p className="login-description">
          Make room for reflection, gentle progress, and care for your whole
          self.
        </p>

        <form onSubmit={submit}>
          <label>
            Your name
            <input
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>
          <label>
            Gmail or email address
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              minLength={8}
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button type="submit">Continue to MuslimCare</button>
        </form>

        <p className="login-demo-notice" role="note">
          Demo sign-in only: no account is created and the password is never
          stored. Connect an authentication provider to enable secure accounts.
        </p>
      </section>
    </main>
  )
}
