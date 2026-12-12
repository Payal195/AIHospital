import { useState } from 'react';
import { CalendarDays, Ticket, FlaskConical, Pill, Clock, ShieldCheck, Lock, CheckCircle2, X, Search, Megaphone } from 'lucide-react';
import { useStore, fmtDate, pad } from '../store.jsx';
import { today, dayOf, SLOTS } from '../data.js';
import { Card, CardHead, Stat, PageHeader, Status, Empty, Field, Badge, AccessDenied, go } from '../ui.jsx';
import PassportView, { ReportList, RxList } from './Passport.jsx';
import Assistant from './Assistant.jsx';

const useMe = () => { const s = useStore(); return { ...s, me: s.patientOf(s.session.id) }; };
const myQueue = (db, id) => db.queue.find((q) => q.patientId === id && q.date === today() && q.status !== 'Completed') || db.queue.find((q) => q.patientId === id && q.date === today());

function Overview() {
  const { db, me, doctorOf, requestRecord } = useMe();
  const [target, setTarget] = useState('AIH-P-1002'); const [denied, setDenied] = useState(null);
  const q = myQueue(db, me.id);
  const apts = db.appointments.filter((a) => a.patientId === me.id && a.status === 'Scheduled' && a.date >= today()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const reports = db.reports.filter((r) => r.patientId === me.id);
  const tryOther = (e) => {
    e.preventDefault(); const id = target.trim().toUpperCase();
    const r = requestRecord(id);
    if (r.ok) go('/app/passport'); else setDenied(id);
  };
  return (
    <div>
      <PageHeader title={`Good day, ${me.name.split(' ')[0]}`} sub="Here is a summary of your care today." action={<a href="#/app/appointments" className="btn-primary"><CalendarDays size={16} />Book appointment</a>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Ticket} label="Queue number" value={q ? `#${pad(q.number)}` : '—'} hint={q ? q.status : 'Not checked in'} tone="navy" />
        <Stat icon={CalendarDays} label="Upcoming visits" value={apts.length} hint={apts[0] ? `Next: ${fmtDate(apts[0].date)}` : 'None scheduled'} />
        <Stat icon={FlaskConical} label="Lab reports" value={reports.length} hint="In your passport" />
        <Stat icon={Pill} label="Current medications" value={me.medications.length} hint="Active" />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <QueueCard q={q} />
        <Card><CardHead title="Upcoming appointments" icon={CalendarDays} action={<a href="#/app/appointments" className="text-xs font-semibold text-brand">See all</a>} />
          {apts.length ? <ul className="divide-y divide-slate-100">{apts.slice(0, 3).map((a) => <li key={a.id} className="flex items-center gap-3 px-5 py-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-center font-display text-xs font-bold leading-tight text-brand">{new Date(a.date + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric' })}<br />{new Date(a.date + 'T00:00').toLocaleDateString('en-GB', { month: 'short' })}</div><div className="flex-1"><p className="text-sm font-semibold text-navy">{doctorOf(a.doctorId)?.name}</p><p className="text-xs text-slate-500">{a.time} · {a.reason}</p></div></li>)}</ul> : <Empty icon={CalendarDays} title="Nothing scheduled" text="Book a visit with one of our doctors." action={<a href="#/app/appointments" className="btn-primary btn-sm">Book now</a>} />}</Card>
        <Card><CardHead title="Recent reports" icon={FlaskConical} action={<a href="#/app/reports" className="text-xs font-semibold text-brand">See all</a>} /><ReportList reports={reports.slice(0, 3)} /></Card>
        <Card className="border-brand/30 bg-brand-50/50"><CardHead title="Privacy check (demo)" icon={ShieldCheck} />
          <form onSubmit={tryOther} className="px-5 pb-5"><p className="text-sm text-slate-600">Patients can only open their own records. Try to open another patient’s Health Passport to see access control in action.</p>
            <div className="mt-3 flex gap-2"><input className="input" value={target} onChange={(e) => setTarget(e.target.value)} aria-label="Patient ID" /><button className="btn-navy shrink-0"><Lock size={15} />Try</button></div></form></Card>
      </div>
      {denied && <AccessDenied onClose={() => setDenied(null)} detail={`Your account can only open its own Health Passport. ${denied} belongs to another patient, so the request was blocked.`} />}
    </div>
  );
}

function QueueCard({ q }) {
  const { db, me, doctorOf, waitFor, checkIn } = useMe();
  const apt = db.appointments.find((a) => a.patientId === me.id && a.date === today() && a.status === 'Scheduled');
  if (!q) return <Card><CardHead title="My queue" icon={Ticket} />{apt ? <div className="px-5 pb-5"><p className="text-sm text-slate-600">You have a visit with {doctorOf(apt.doctorId)?.name} at {apt.time} today. Check in when you arrive.</p><button className="btn-primary mt-4" onClick={() => checkIn(me.id, apt.doctorId)}>Check in now</button></div> : <Empty icon={Ticket} title="Not in a queue" text="When you book or check in for a visit today, your number appears here." />}</Card>;
  const serving = db.queue.find((x) => x.doctorId === q.doctorId && x.date === q.date && x.status === 'In Progress');
  const wait = waitFor(q);
  return (
    <Card className="overflow-hidden"><CardHead title="My queue" icon={Ticket} action={<Status s={q.status} />} />
      <div className="px-5 pb-5"><div className="flex items-center gap-5 rounded-2xl bg-navy p-5 text-white">
        <div><p className="text-xs text-sky-200">Your number</p><p className="font-display text-5xl font-extrabold">#{pad(q.number)}</p></div>
        <div className="border-l border-white/20 pl-5 text-sm"><p className="text-sky-200">Now serving</p><p className="font-display text-2xl font-extrabold">{serving ? `#${pad(serving.number)}` : '—'}</p><p className="mt-1 text-xs text-sky-200">{doctorOf(q.doctorId)?.name} · {doctorOf(q.doctorId)?.room}</p></div></div>
        <p className="mt-4 flex items-center gap-2 text-sm text-slate-700"><Clock size={16} className="text-brand" />{q.status === 'Completed' ? 'Your visit is complete.' : q.status === 'In Progress' ? 'It is your turn. Please go to the consultation room.' : `Estimated waiting time: about ${wait} minutes`}</p>
        <a href="#/app/queue" className="mt-3 inline-block text-xs font-semibold text-brand">View full queue →</a></div></Card>
  );
}

function QueuePage() {
  const { db, me, doctorOf, waitFor } = useMe();
  const q = myQueue(db, me.id);
  const board = q ? db.queue.filter((x) => x.doctorId === q.doctorId && x.date === q.date).sort((a, b) => a.number - b.number) : [];
  return (<div><PageHeader title="My queue" sub="Live status for today’s visit. Other patients’ names are hidden to protect their privacy." />
    <div className="grid gap-5 lg:grid-cols-2"><QueueCard q={q} />
      <Card><CardHead title={q ? `${doctorOf(q.doctorId)?.name} · today` : 'Today’s queue'} icon={Megaphone} />
        {board.length ? <ul className="divide-y divide-slate-100">{board.map((x) => <li key={x.id} className={`flex items-center gap-3 px-5 py-3 ${x.id === q.id ? 'bg-brand-50' : ''}`}><span className="font-display text-lg font-extrabold text-navy">#{pad(x.number)}</span><span className="flex-1 text-sm font-semibold">{x.id === q.id ? 'You' : 'Patient'}{x.id !== q.id && x.status === 'Waiting' && <span className="ml-2 text-xs font-normal text-slate-400">~{waitFor(x)} min</span>}</span><Status s={x.status} /></li>)}</ul> : <Empty icon={Ticket} title="No queue yet" text="Check in from the Overview page once you arrive at the hospital." />}</Card></div></div>);
}

function Appointments() {
  const { db, me, doctorOf, bookAppointment, setAppointmentStatus, notify } = useMe();
  const doctors = db.doctors.filter((d) => d.status === 'active');
  const [f, setF] = useState({ doctorId: me.doctorId || doctors[0]?.id, date: today(), time: '', reason: '' }); const [err, setErr] = useState({});
  const taken = (t) => db.appointments.some((a) => a.doctorId === f.doctorId && a.date === f.date && a.time === t && a.status === 'Scheduled');
  const submit = (e) => {
    e.preventDefault(); const x = {};
    if (!f.date || f.date < today()) x.date = 'Choose today or a future date.';
    if (!f.time) x.time = 'Select a time slot.';
    if (f.reason.trim().length < 3) x.reason = 'Add a short reason for the visit.';
    setErr(x); if (Object.keys(x).length) return;
    const r = bookAppointment({ patientId: me.id, ...f });
    if (r.error) return setErr({ time: r.error });
    notify(f.date === today() ? 'Appointment booked. You were added to today’s queue.' : 'Appointment booked.'); setF({ ...f, time: '', reason: '' });
  };
  const mine = db.appointments.filter((a) => a.patientId === me.id).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  return (<div><PageHeader title="Appointments" sub="Book a visit and manage your upcoming appointments." />
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <Card><CardHead title="Book an appointment" icon={CalendarDays} />
        <form onSubmit={submit} noValidate className="space-y-4 px-5 pb-5">
          <Field label="Doctor"><select className="input" value={f.doctorId} onChange={(e) => setF({ ...f, doctorId: e.target.value, time: '' })}>{doctors.map((d) => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}</select></Field>
          <Field label="Date" error={err.date}><input type="date" min={today()} className={`input ${err.date ? 'input-err' : ''}`} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value, time: '' })} /></Field>
          <Field label="Time slot" error={err.time}><div className="grid grid-cols-4 gap-2">{SLOTS.map((t) => <button type="button" key={t} disabled={taken(t)} onClick={() => setF({ ...f, time: t })} className={`rounded-lg border py-2 text-xs font-semibold transition ${f.time === t ? 'border-brand bg-brand text-white' : 'border-slate-200 text-navy hover:border-brand disabled:text-slate-300 disabled:line-through disabled:hover:border-slate-200'}`}>{t}</button>)}</div></Field>
          <Field label="Reason for visit" error={err.reason}><input className={`input ${err.reason ? 'input-err' : ''}`} value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} placeholder="e.g. Follow-up for blood pressure" /></Field>
          <button className="btn-primary w-full">Confirm appointment</button></form></Card>
      <Card><CardHead title="My appointments" icon={CalendarDays} />
        {mine.length ? <ul className="divide-y divide-slate-100">{mine.map((a) => <li key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5"><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-navy">{doctorOf(a.doctorId)?.name}</p><p className="text-xs text-slate-500">{fmtDate(a.date)} · {a.time} · {a.reason}</p></div><Status s={a.status} />{a.status === 'Scheduled' && <button onClick={() => { setAppointmentStatus(a.id, 'Cancelled'); notify('Appointment cancelled.'); }} className="btn-danger btn-sm"><X size={13} />Cancel</button>}</li>)}</ul> : <Empty icon={CalendarDays} title="No appointments" text="Use the form to book your first visit." />}</Card></div></div>);
}

const Reports = () => { const { db, me } = useMe(); return <div><PageHeader title="Lab reports" sub="Laboratory and imaging results added by your care team." /><Card><ReportList reports={db.reports.filter((r) => r.patientId === me.id).sort((a, b) => b.date.localeCompare(a.date))} /></Card></div>; };
const Rx = () => { const { db, me } = useMe(); return <div><PageHeader title="Prescriptions" sub="Medicines prescribed by your doctors." /><Card className="pt-1"><RxList list={db.prescriptions.filter((r) => r.patientId === me.id).sort((a, b) => b.date.localeCompare(a.date))} /></Card></div>; };
const Passport = () => { const { me } = useMe(); return <div><PageHeader title="Digital Health Passport" sub="Your complete medical record in one place. Only you and your assigned doctor can see it." /><PassportView patient={me} mode="patient" /></div>; };

function Profile() {
  const { me, updatePatient, doctorOf } = useMe();
  const [f, setF] = useState({ phone: me.phone, address: me.address, ename: me.emergency?.name || '', erel: me.emergency?.relation || '', ephone: me.emergency?.phone || '' }); const [err, setErr] = useState({});
  const save = (e) => {
    e.preventDefault(); const x = {};
    if (!/^[+\d][\d\s-]{6,}$/.test(f.phone)) x.phone = 'Enter a valid phone number.';
    if (f.ephone && !/^[+\d][\d\s-]{6,}$/.test(f.ephone)) x.ephone = 'Enter a valid phone number.';
    setErr(x); if (Object.keys(x).length) return;
    updatePatient(me.id, { phone: f.phone, address: f.address, emergency: { name: f.ename, relation: f.erel, phone: f.ephone } }, true);
  };
  return (<div><PageHeader title="My profile" sub="Keep your contact and emergency details up to date." />
    <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]"><Card className="p-5"><p className="font-display text-xl font-extrabold text-navy">{me.name}</p><p className="text-sm text-slate-500">{me.id}</p>
      <dl className="mt-4 space-y-2 text-sm">{[['Email', me.email], ['Age', me.age], ['Gender', me.gender], ['Blood group', me.blood], ['Assigned doctor', doctorOf(me.doctorId)?.name]].map(([k, v]) => <div key={k} className="flex justify-between border-b border-slate-100 pb-2"><dt className="text-slate-500">{k}</dt><dd className="font-semibold text-navy">{v}</dd></div>)}</dl>
      <p className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-500"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" />Medical details such as allergies and conditions are updated by your doctor.</p></Card>
      <Card><CardHead title="Contact & emergency details" icon={ShieldCheck} /><form onSubmit={save} noValidate className="space-y-4 px-5 pb-5">
        <Field label="Phone" error={err.phone}><input className={`input ${err.phone ? 'input-err' : ''}`} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <Field label="Address"><input className="input" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Emergency contact name"><input className="input" value={f.ename} onChange={(e) => setF({ ...f, ename: e.target.value })} /></Field><Field label="Relationship"><input className="input" value={f.erel} onChange={(e) => setF({ ...f, erel: e.target.value })} /></Field></div>
        <Field label="Emergency contact phone" error={err.ephone}><input className={`input ${err.ephone ? 'input-err' : ''}`} value={f.ephone} onChange={(e) => setF({ ...f, ephone: e.target.value })} /></Field>
        <button className="btn-primary">Save changes</button></form></Card></div></div>);
}

export default { overview: Overview, passport: Passport, appointments: Appointments, queue: QueuePage, reports: Reports, prescriptions: Rx, assistant: Assistant, profile: Profile };
