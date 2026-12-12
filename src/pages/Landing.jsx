import { useState } from 'react';
import { ArrowRight, IdCard, Ticket, Bot, CalendarCheck, ShieldCheck, LineChart, FileHeart, Stethoscope, Mail, Phone, MapPin, Menu, X, CheckCircle2, UserRound, HeartPulse, Building2, FlaskConical } from 'lucide-react';
import { Brand, Logo, Field, go, Badge } from '../ui.jsx';
import { useStore } from '../store.jsx';

const FEATURES = [
  [IdCard, 'Digital Health Passport', 'Blood group, allergies, conditions, medications and reports in one secure record that follows the patient.'],
  [Ticket, 'Live queue management', 'Patients see their queue number and waiting time. Doctors update status with one tap.'],
  [Bot, 'AI healthcare assistant', 'Plain-language answers about medical terms and help finding reports. Never a diagnosis.'],
  [CalendarCheck, 'Easy appointments', 'Book a doctor, choose a free slot and get an instant confirmation.'],
  [FileHeart, 'Organised records', 'Prescriptions, lab results and visit history sorted by date and easy to search.'],
  [ShieldCheck, 'Role-based privacy', 'Patients see only their own data. Doctors see only their assigned patients.'],
  [Stethoscope, 'Doctor workspace', 'Add diagnoses and prescriptions and review a patient’s full history in seconds.'],
  [LineChart, 'Hospital analytics', 'Administrators monitor patients, appointments and queues from one dashboard.'],
];
const STEPS = [
  ['Register or sign in', 'Patients, doctors and administrators each get a workspace built for their role.'],
  ['Connect to your care team', 'Patients book appointments and check in. Doctors see who is waiting and who is next.'],
  ['Keep everything in one place', 'Diagnoses, prescriptions and reports flow into the patient’s Health Passport automatically.'],
];

export default function Landing() {
  const { loginDemo } = useStore();
  const [nav, setNav] = useState(false);
  const [sent, setSent] = useState(false);
  const [f, setF] = useState({ name: '', email: '', msg: '' });
  const [err, setErr] = useState({});
  const demo = (r) => { loginDemo(r); go('/app/overview'); };
  const submit = (e) => {
    e.preventDefault();
    const x = {};
    if (f.name.trim().length < 2) x.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Enter a valid email address.';
    if (f.msg.trim().length < 10) x.msg = 'Write at least 10 characters.';
    setErr(x); if (!Object.keys(x).length) setSent(true);
  };
  const links = [['Features', '#features'], ['How it works', '#how'], ['Benefits', '#benefits'], ['Contact', '#contact']];

  return (
    <div className="bg-white">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Brand />
          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex">{links.map(([l, h]) => <a key={l} href={h} className="hover:text-brand">{l}</a>)}</nav>
          <div className="hidden items-center gap-2 md:flex"><a href="#/login" className="btn-ghost">Sign in</a><a href="#/register" className="btn-primary">Get started</a></div>
          <button className="md:hidden" onClick={() => setNav(!nav)} aria-label="Menu">{nav ? <X /> : <Menu />}</button>
        </div>
        {nav && <div className="space-y-1 border-t px-5 py-3 md:hidden">{links.map(([l, h]) => <a key={l} href={h} onClick={() => setNav(false)} className="block py-2 font-semibold text-navy">{l}</a>)}<a href="#/register" className="btn-primary mt-2 w-full">Get started</a></div>}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 opacity-[.07]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:py-24 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <Badge tone="blue" className="!bg-white/10 !text-sky-200 !ring-white/20">University MVP prototype</Badge>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-[3.4rem]">Smarter Healthcare, Connected Care.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-sky-100/90">AIHospital brings patients, doctors and hospital administrators onto one platform. Records are organised, queues are visible and basic health questions get a clear answer.</p>
            <div className="mt-8 flex flex-wrap gap-3"><a href="#/register" className="btn bg-white text-navy hover:bg-sky-50 !px-6 !py-3">Get started <ArrowRight size={18} /></a><a href="#features" className="btn border border-white/30 text-white hover:bg-white/10 !px-6 !py-3">Explore features</a></div>
            <div className="mt-10">
              <p className="mb-3 text-sm font-semibold text-sky-200">Presenting? Open a ready-made demo account:</p>
              <div className="flex flex-wrap gap-2">
                {[['patient', UserRound, 'Patient'], ['doctor', Stethoscope, 'Doctor'], ['admin', Building2, 'Administrator']].map(([r, I, l]) => <button key={r} onClick={() => demo(r)} className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold ring-1 ring-white/20 transition hover:bg-white/20"><I size={16} />{l}</button>)}
              </div>
            </div>
          </div>

          {/* Passport preview */}
          <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
            <div className="rounded-3xl bg-white p-6 text-navy shadow-2xl">
              <div className="flex items-center justify-between"><Logo className="h-9 w-auto" /><Badge tone="green"><ShieldCheck size={12} />Verified</Badge></div>
              <p className="mt-4 text-xs font-semibold text-slate-500">Health Passport</p>
              <p className="font-display text-xl font-extrabold">Sara Khan</p>
              <p className="text-sm text-slate-500">AIH-P-1001 · 34 · Female</p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[['Blood', 'B+'], ['Allergies', '2'], ['Medications', '2']].map(([l, v]) => <div key={l} className="rounded-xl bg-brand-50 py-3"><p className="font-display text-xl font-extrabold text-brand">{v}</p><p className="text-xs text-slate-600">{l}</p></div>)}
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><FlaskConical size={18} className="text-brand" /><span className="flex-1 font-semibold">HbA1c & Glucose</span><Badge tone="red">Review</Badge></div>
                <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><HeartPulse size={18} className="text-brand" /><span className="flex-1 font-semibold">Hypertension</span><Badge tone="blue">Active</Badge></div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-4 w-52 rounded-2xl bg-brand p-4 shadow-xl sm:-left-10">
              <p className="text-xs font-semibold text-sky-100">Your queue number</p>
              <p className="font-display text-4xl font-extrabold">#04</p>
              <p className="text-xs text-sky-100">About 15 min wait · Now serving #02</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-20">
        <h2 className="font-display text-3xl font-extrabold text-navy">Everything a hospital visit needs</h2>
        <p className="mt-3 max-w-2xl text-slate-600">One connected platform replaces paper files, hallway guesswork and scattered reports.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([I, t, d]) => <div key={t} className="card p-5 transition hover:-translate-y-1 hover:border-brand/40"><div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand"><I size={22} /></div><h3 className="mt-4 font-display font-bold text-navy">{t}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{d}</p></div>)}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-16 bg-brand-50 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-display text-3xl font-extrabold text-navy">How it works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map(([t, d], i) => <div key={t} className="relative rounded-2xl bg-white p-6 shadow-card"><span className="grid h-9 w-9 place-items-center rounded-full bg-navy font-display font-bold text-white">{i + 1}</span><h3 className="mt-4 font-display font-bold text-navy">{t}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{d}</p></div>)}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-20">
        <div className="grid gap-6 md:grid-cols-2">
          {[['For patients', UserRound, ['See your queue number and waiting time from your phone', 'Carry your allergies, medications and reports everywhere', 'Book and manage appointments without calling', 'Ask the AI assistant what a medical term means']],
            ['For doctors', Stethoscope, ['Open the full Health Passport of every assigned patient', 'Add diagnoses and prescriptions in one workflow', 'Run the patient queue with a single “Call next” button', 'Spend less time searching for old reports']]].map(([t, I, items]) => (
            <div key={t} className="card p-7"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-white"><I size={22} /></div><h3 className="font-display text-xl font-extrabold text-navy">{t}</h3></div>
              <ul className="mt-5 space-y-3">{items.map((x) => <li key={x} className="flex gap-3 text-sm text-slate-700"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-brand" />{x}</li>)}</ul></div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-16 bg-slate-50 py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-navy">Talk to the AIHospital team</h2>
            <p className="mt-3 text-slate-600">Interested in a pilot, or have feedback on the prototype? Send us a message.</p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              <li className="flex items-center gap-3"><Mail size={18} className="text-brand" />hello@aihospital.demo</li>
              <li className="flex items-center gap-3"><Phone size={18} className="text-brand" />+92 21 0000 0000</li>
              <li className="flex items-center gap-3"><MapPin size={18} className="text-brand" />Karachi, Pakistan</li>
            </ul>
          </div>
          <form onSubmit={submit} className="card space-y-4 p-6" noValidate>
            {sent ? <div className="py-10 text-center"><CheckCircle2 className="mx-auto text-emerald-600" size={40} /><p className="mt-3 font-display font-bold text-navy">Message sent</p><p className="text-sm text-slate-500">This is a demo form, so nothing leaves your computer.</p></div> : <>
              <Field label="Your name" error={err.name}><input className={`input ${err.name ? 'input-err' : ''}`} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
              <Field label="Email" error={err.email}><input className={`input ${err.email ? 'input-err' : ''}`} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
              <Field label="Message" error={err.msg}><textarea rows="4" className={`input ${err.msg ? 'input-err' : ''}`} value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} /></Field>
              <button className="btn-primary w-full">Send message</button></>}
          </form>
        </div>
      </section>

      <footer className="bg-navy text-sky-100">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm sm:flex-row">
          <Brand dark size="text-base" />
          <p className="max-w-xl text-center text-xs text-sky-200/80 sm:text-right">© {new Date().getFullYear()} AIHospital. Prototype for demonstration only, using fictional data. Not a production-certified healthcare system and not a substitute for professional medical advice.</p>
        </div>
      </footer>
    </div>
  );
}
