export default function Register() {
  return (
    <main className="auth">
      <h1>Register</h1>
      <p className="auth-banner">
        Early Access: Local mode is active — all drafts are saved automatically
        in your browser without an account.
      </p>
      <form onSubmit={(e) => e.preventDefault()}>
        <label className="auth-field" htmlFor="reg-email">
          Email
          <input
            id="reg-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@agency.com"
            disabled
          />
        </label>
        <label className="auth-field" htmlFor="reg-password">
          Password
          <input
            id="reg-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            disabled
          />
        </label>
        <button type="submit" className="primary auth-submit" disabled>
          Create Account (Coming Soon)
        </button>
      </form>
      <p className="auth-footer">
        Already using local mode? <a href="#/analyzer">Open Analyzer</a> ·{' '}
        <a href="#/login">Login</a>
      </p>
    </main>
  );
}
