import { useState } from 'react';
import { UserRound, Stethoscope, Building2, Eye, EyeOff, Lock, ArrowLeft } from 'lucide-react';
import { useStore } from '../store.jsx';
import { DEMO } from '../data.js';
import { Field, Logo, go } from '../ui.jsx';

const ROLES = [['patient', 'Patient', UserRound], ['doctor', 'Doctor', Stethoscope], ['admin', 'Administrator', Building2]];

export default function Login({ mode }) {
  const { login, register } = useStore();
  const [reg, setReg] = useState(mode === 'register');
  const [role, setRole] = useState('patient');
  const [show, setShow] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '', age: '', gender: 'Female', phone: '', specialty: '' });
  const [err, setErr] = useState({});
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const fill = (r) => { setRole(r); setReg(false); setF({ ...f, email: DEMO[r].email, password: DEMO[r].password }); setErr({}); setMsg(null); };

  const submit = (e) => {
    e.preventDefault(); setMsg(null);
    const x = {};
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Enter a valid email address.';
    if (f.password.length < 6) x.password = 'Password must be at least 6 characters.';
    if (reg) { if (f.name.trim().length < 2) x.name = 'Enter your full name.'; if (role === 'patient' && !(Number(f.age) > 0 && Number(f.age) < 120)) x.age = 'Enter a valid age.'; }
    setErr(x); if (Object.keys(x).length) return;
    if (reg) {
      const r = register(role, f);
      if (r.error) return setMsg({ t: 'err', m: r.error });
      if (r.pending) { setReg(false); return setMsg({ t: 'ok', m: 'Registration submitted. An administrator must approve your doctor account before you can sign in.' }); }
      return go('/app/overview');
    }
    const r = login(f.email, f.password, role);
    if (r.error) return setMsg({ t: 'err', m: r.error });
    go('/app/overview');
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[.9fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-navy p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 opacity-[.07]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
        <a href="#/" className="relative flex items-center gap-2 text-sm font-semibold text-sky-200 hover:text-white"><ArrowLeft size={16} />Back to home</a>
        <div className="relative"><div className="inline-block rounded-3xl bg-white p-5"><Logo full className="h-28 w-auto" /></div>
          <h2 className="mt-8 font-display text-3xl font-extrabold leading-tight">One platform for patients, doctors and administrators.</h2>
          <p className="mt-3 max-w-sm text-sky-100/80">Each role sees only what it needs. Try all three with the demo accounts.</p></div>
        <div className="relative flex items-start gap-3 rounded-xl bg-white/10 p-4 text-sm text-sky-100"><Lock size={18} className="mt-0.5 shrink-0" />Demo build: passwords are stored in your browser only. Production would use encrypted storage and multi-factor sign-in.</div>
      </aside>

      <main className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <a href="#/" className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-brand lg:hidden"><ArrowLeft size={16} />Home</a>
          <h1 className="font-display text-2xl font-extrabold text-navy">{reg ? 'Create your account' : 'Welcome back'}</h1>
          <p className="mt-1 text-sm text-slate-500">{reg ? 'Choose a role to get started.' : 'Sign in to your AIHospital workspace.'}</p>

          <div className="mt-6 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Role">
            {ROLES.filter(([r]) => !(reg && r === 'admin')).map(([r, l, I]) => (
              <button key={r} type="button" role="radio" aria-checked={role === r} onClick={() => { setRole(r); setMsg(null); }} className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-semibold transition ${role === r ? 'border-brand bg-brand-50 text-brand' : 'border-slate-200 text-slate-600 hover:border-brand/40'}`}><I size={20} />{l}</button>
            ))}
          </div>

          {!reg && <div className="mt-4 rounded-xl bg-brand-50 p-3 text-xs text-navy"><p className="font-semibold">Quick demo login</p>
            <div className="mt-2 flex flex-wrap gap-2">{ROLES.map(([r, l]) => <button key={r} type="button" onClick={() => fill(r)} className="rounded-lg bg-white px-2.5 py-1 font-semibold text-brand ring-1 ring-brand/20 hover:bg-brand hover:text-white">Fill {l}</button>)}</div>
            <p className="mt-2 text-slate-600">Selected role: {DEMO[role].email} / {DEMO[role].password}</p></div>}

          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            {msg && <div role="alert" className={`rounded-xl p-3 text-sm font-semibold ${msg.t === 'err' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{msg.m}</div>}
            {reg && <Field label="Full name" error={err.name}><input className={`input ${err.name ? 'input-err' : ''}`} value={f.name} onChange={set('name')} /></Field>}
            <Field label="Email" error={err.email}><input type="email" autoComplete="email" className={`input ${err.email ? 'input-err' : ''}`} value={f.email} onChange={set('email')} /></Field>
            <Field label="Password" error={err.password}>
              <div className="relative"><input type={show ? 'text' : 'password'} autoComplete="current-password" className={`input pr-10 ${err.password ? 'input-err' : ''}`} value={f.password} onChange={set('password')} />
                <button type="button" onClick={() => setShow(!show)} aria-label="Show password" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
            </Field>
            {reg && role === 'patient' && <div className="grid grid-cols-2 gap-3"><Field label="Age" error={err.age}><input type="number" className={`input ${err.age ? 'input-err' : ''}`} value={f.age} onChange={set('age')} /></Field>
              <Field label="Gender"><select className="input" value={f.gender} onChange={set('gender')}><option>Female</option><option>Male</option><option>Other</option></select></Field></div>}
            {reg && role === 'doctor' && <Field label="Specialty"><input className="input" placeholder="e.g. Dermatology" value={f.specialty} onChange={set('specialty')} /></Field>}
            <button className="btn-primary w-full !py-3">{reg ? 'Create account' : 'Sign in'}</button>
          </form>
          <p className="mt-5 text-center text-sm text-slate-600">{reg ? 'Already registered?' : 'New to AIHospital?'} <button onClick={() => { setReg(!reg); setErr({}); setMsg(null); if (!reg && role === 'admin') setRole('patient'); }} className="font-semibold text-brand hover:underline">{reg ? 'Sign in' : 'Create an account'}</button></p>
        </div>
      </main>
    </div>
  );
}
