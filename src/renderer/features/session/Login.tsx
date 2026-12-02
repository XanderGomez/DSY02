import { useRef, useState, type FormEvent } from 'react';
import { signInWithEmailAndPassword, type Auth } from 'firebase/auth';
import { staffDirectory, type LoginEmployee } from './staffDirectory';
import EmployeePicker from './EmployeePicker';

function LockIcon() {
  return (
    <svg aria-hidden="true" className="size-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </svg>
  );
}

export default function Login({ auth }: { auth: Auth }) {
  const accounts = staffDirectory(auth.app.options.projectId);
  const [byEmail, setByEmail] = useState(false);
  const [email, setEmail] = useState('');
  const [selected, setSelected] = useState<LoginEmployee>();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const passwordRef = useRef<HTMLInputElement>(null);
  const loginEmail = byEmail ? email.trim() : selected?.email;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !loginEmail || !password) return;
    setBusy(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, loginEmail, password);
    } catch {
      setError('Sign-in failed. Check your account, password, and internet connection.');
    } finally { setBusy(false); }
  }

  return (
    <main className="px-4 pb-12 pt-8 sm:px-6 sm:pt-12">
      <section aria-labelledby="login-title" className="mx-auto w-full max-w-lg rounded-2xl border border-stone-200 bg-white shadow-xl shadow-emerald-950/5">
        <div className="p-6 sm:p-9">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><LockIcon /></span>
            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-800">Staff access</span>
          </div>
          <h1 id="login-title" className="text-2xl font-semibold tracking-tight text-stone-900 focus:outline-none sm:text-3xl">Welcome back</h1>
          <p className="mt-2 text-sm leading-6 text-stone-500">Sign in with your employee account to start your session.</p>

          <form className="mt-7 space-y-6" onSubmit={submit}>
            <div>
              {byEmail ? <label className="block text-sm font-medium text-stone-800">
                Employee email
                <input type="email" name="email" autoComplete="username" required value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 block min-h-12 w-full rounded-lg border border-stone-300 px-3 shadow-sm focus:outline-emerald-700" />
              </label> : <EmployeePicker employees={accounts} value={selected} onChange={(employee) => {
                setSelected(accounts.find((row) => row.id === employee?.id));
                setPassword('');
                setShowPassword(false);
                setError('');
                if (employee) passwordRef.current?.focus();
              }} />}
              <button type="button" className="mt-2 text-sm text-emerald-800 underline"
                onClick={() => { setByEmail(!byEmail); setPassword(''); setShowPassword(false); setError(''); }}>
                {byEmail ? 'Search employees' : 'Sign in with email'}
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-800" htmlFor="employee-password">Password</label>
              <div className="mt-2 flex min-h-12 items-center gap-3 rounded-lg border border-stone-300 bg-white px-3 text-stone-400 shadow-sm transition focus-within:border-emerald-700 focus-within:ring-3 focus-within:ring-emerald-700/10">
                <LockIcon />
                <input
                  ref={passwordRef}
                  name="password"
                  autoComplete="current-password"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-stone-900 outline-none placeholder:text-stone-400"
                  id="employee-password"
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  placeholder="Enter your password"
                  spellCheck={false}
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((current) => !current)} className="grid size-9 shrink-0 place-items-center rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-800 focus-visible:outline-2 focus-visible:outline-emerald-700">
                  <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />{showPassword && <path d="m3 3 18 18" />}</svg>
                </button>
              </div>
            </div>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

            <button disabled={busy || !password || !loginEmail} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500 disabled:shadow-none" type="submit">
              {busy ? 'Signing in…' : 'Sign in'}
              <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>
            </button>
          </form>

        </div>
      </section>
    </main>
  );
}
