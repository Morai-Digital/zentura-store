'use client';
import { useState } from 'react';

export default function Login() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
    if (res.ok) return window.location.assign('/admin');
    setError((await res.json().catch(() => ({}))).error || 'Sign in failed.');
    setBusy(false);
  };

  return (
    <div className="admin login">
      <form onSubmit={submit} className="panel">
        <img src="/img/mark-black.png" alt="Zentura" />
        <h1>Admin sign in</h1>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus /></label>
        <button className="a-btn primary" disabled={busy}>Sign in</button>
        <p className="error" role="alert">{error}</p>
      </form>
    </div>
  );
}
