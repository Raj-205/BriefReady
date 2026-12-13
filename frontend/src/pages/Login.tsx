export default function Login() {
  return (
    <main className="auth">
      <h1>Login</h1>
      <p className="auth-banner">
        Early Access: Local mode is active — all drafts are saved automatically
        in your browser without an account.
      </p>
      <form onSubmit={(e) => e.preventDefault()}>
        <label className="auth-field" htmlFor="login-email">
          Email
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@agency.com"
            disabled
          />
        </label>
        <label className="auth-field" htmlFor="login-password">
          Password
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            disabled
          />
        </label>
        <button type="submit" className="primary auth-submit" disabled>
          Login (Coming Soon)
        </button>
      </form>
      <p className="auth-footer">
        Want to jump straight in? <a href="#/analyzer">Open Analyzer</a> ·{' '}
        <a href="#/register">Register</a>
      </p>
    </main>
  );
}
