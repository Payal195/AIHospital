import { useEffect, useState } from 'react';
import { Users, Ticket, CalendarDays, Search, Lock, ArrowLeft, PlayCircle, CheckCircle2, Clock3, SkipForward, FolderOpen, ShieldAlert } from 'lucide-react';
import { useStore, fmtDate, pad } from '../store.jsx';
import { today } from '../data.js';
import { Card, CardHead, Stat, PageHeader, Status, Empty, Avatar, Badge, AccessDenied, go } from '../ui.jsx';
import PassportView from './Passport.jsx';

const useDoc = () => { const s = useStore(); return { ...s, me: s.doctorOf(s.session.id) }; };

function QueueTable({ doctorId, compact }) {
  const { db, patientOf, setQueueStatus, callNext, notify } = useDoc();
  const rows = db.queue.filter((q) => q.doctorId === doctorId && q.date === today()).sort((a, b) => a.number - b.number);
  const serving = rows.find((r) => r.status === 'In Progress');
  return (
    <Card><CardHead title="Today’s patient queue" icon={Ticket} action={<button className="btn-primary btn-sm" onClick={() => { callNext(doctorId); notify('Queue updated.'); }}><SkipForward size={14} />Call next</button>} />
      <div className="px-5 pb-3"><p className="text-sm text-slate-600">Now serving: <b className="text-navy">{serving ? `#${pad(serving.number)} ${patientOf(serving.patientId)?.name}` : 'nobody'}</b></p></div>
      {rows.length ? <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Queue</th><th className="th">Patient</th><th className="th">Check-in</th><th className="th">Status</th>{!compact && <th className="th">Update</th>}</tr></thead><tbody>
        {rows.map((q) => <tr key={q.id} className={q.status === 'In Progress' ? 'bg-brand-50/60' : ''}><td className="td font-display text-lg font-extrabold text-navy">#{pad(q.number)}</td><td className="td"><p className="font-semibold">{patientOf(q.patientId)?.name}</p><p className="text-xs text-slate-500">{q.patientId}</p></td><td className="td text-slate-500">{q.checkIn}</td><td className="td"><Status s={q.status} /></td>
          {!compact && <td className="td"><div className="flex gap-1.5">{[['Waiting', Clock3], ['In Progress', PlayCircle], ['Completed', CheckCircle2]].map(([s, I]) => <button key={s} title={s} aria-label={`Mark ${s}`} disabled={q.status === s} onClick={() => setQueueStatus(q.id, s)} className={`rounded-lg border p-1.5 transition ${q.status === s ? 'border-brand bg-brand text-white' : 'border-slate-200 text-slate-500 hover:border-brand hover:text-brand'}`}><I size={16} /></button>)}</div></td>}</tr>)}</tbody></table></div> : <Empty icon={Ticket} title="Queue is empty" text="Patients appear here when they book for today or check in." />}</Card>
  );
}

function Overview() {
  const { db, me, patientOf } = useDoc();
  const mine = db.patients.filter((p) => p.doctorId === me.id);
  const apts = db.appointments.filter((a) => a.doctorId === me.id && a.date === today() && a.status === 'Scheduled').sort((a, b) => a.time.localeCompare(b.time));
  const q = db.queue.filter((x) => x.doctorId === me.id && x.date === today());
  return (<div><PageHeader title={`Welcome, ${me.name}`} sub={`${me.specialty} · ${me.room} · ${me.hours}`} />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat icon={Users} label="Assigned patients" value={mine.length} /><Stat icon={CalendarDays} label="Appointments today" value={apts.length} /><Stat icon={Ticket} label="Waiting now" value={q.filter((x) => x.status === 'Waiting').length} tone="navy" /><Stat icon={CheckCircle2} label="Seen today" value={q.filter((x) => x.status === 'Completed').length} /></div>
    <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]"><QueueTable doctorId={me.id} compact />
      <Card><CardHead title="Today’s appointments" icon={CalendarDays} />{apts.length ? <ul className="divide-y divide-slate-100">{apts.map((a) => <li key={a.id} className="flex items-center gap-3 px-5 py-3"><span className="w-12 font-display font-bold text-brand">{a.time}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-navy">{patientOf(a.patientId)?.name}</p><p className="truncate text-xs text-slate-500">{a.reason}</p></div><button className="btn-ghost btn-sm" onClick={() => go(`/app/patients/${a.patientId}`)}>Open</button></li>)}</ul> : <Empty icon={CalendarDays} title="Free day" text="No appointments scheduled for today." />}</Card></div></div>);
}

function Patients({ param }) {
  const { db, me, session, patientOf, requestRecord, canAccess, doctorOf } = useDoc();
  const [q, setQ] = useState(''); const [denied, setDenied] = useState(null); const [scope, setScope] = useState('mine');

  if (param) return <Detail id={param} />;
  const needle = q.trim().toLowerCase();
  const list = db.patients.filter((p) => (scope === 'all' ? true : p.doctorId === me.id) && (!needle || p.name.toLowerCase().includes(needle) || p.id.toLowerCase().includes(needle)));
  const open = (p) => { const r = requestRecord(p.id); if (r.ok) go(`/app/patients/${p.id}`); else setDenied(p); };
  return (<div><PageHeader title="Patients" sub="Search by name or patient ID. You can open the Health Passport of your assigned patients only." />
    <Card><div className="flex flex-wrap items-center gap-3 p-4"><div className="relative min-w-[220px] flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Search patients…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search patients" /></div>
      <div className="flex rounded-xl bg-slate-100 p-1 text-sm font-semibold">{[['mine', 'My patients'], ['all', 'All hospital']].map(([v, l]) => <button key={v} onClick={() => setScope(v)} className={`rounded-lg px-3 py-1.5 ${scope === v ? 'bg-white text-navy shadow-sm' : 'text-slate-500'}`}>{l}</button>)}</div></div>
      {list.length ? <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Patient</th><th className="th">Conditions</th><th className="th">Assigned to</th><th className="th" /></tr></thead><tbody>
        {list.map((p) => { const ok = canAccess(p.id); return <tr key={p.id} className="hover:bg-slate-50/60"><td className="td"><div className="flex items-center gap-3"><Avatar name={p.name} /><div><p className="font-semibold text-navy">{p.name}</p><p className="text-xs text-slate-500">{p.id} · {p.age} · {p.gender}</p></div></div></td>
          <td className="td"><div className="flex flex-wrap gap-1">{ok ? p.conditions.map((c) => <Badge key={c} tone="blue">{c}</Badge>) : <span className="text-xs text-slate-400">Hidden</span>}</div></td><td className="td text-slate-600">{ok ? 'You' : doctorOf(p.doctorId)?.name}</td>
          <td className="td text-right">{ok ? <button className="btn-primary btn-sm" onClick={() => open(p)}><FolderOpen size={14} />Open passport</button> : <button className="btn-ghost btn-sm" onClick={() => open(p)}><Lock size={14} />Restricted</button>}</td></tr>; })}</tbody></table></div> : <Empty icon={Search} title="No patients found" text="Try a different name or patient ID." />}</Card>
    {denied && <AccessDenied onClose={() => setDenied(null)} detail={`${denied.name} (${denied.id}) is assigned to ${doctorOf(denied.doctorId)?.name}. Doctors can only open the records of their own assigned patients.`} />}</div>);
}

function Detail({ id }) {
  const { patientOf, canAccess, log, session } = useDoc();
  const p = patientOf(id); const ok = p && canAccess(id);
  useEffect(() => { if (!ok) log(`ACCESS DENIED: doctor tried to open record ${id}`, 'security'); }, [id]); // eslint-disable-line
  if (!ok) return <Card className="mx-auto max-w-lg p-8 text-center"><ShieldAlert className="mx-auto text-red-600" size={40} /><p className="mt-3 font-display text-lg font-bold text-navy">Access denied</p><p className="mt-1 text-sm text-slate-600">This patient is not assigned to you, or the record does not exist.</p><button className="btn-primary mt-5" onClick={() => go('/app/patients')}>Back to my patients</button></Card>;
  return (<div><button onClick={() => go('/app/patients')} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-brand no-print"><ArrowLeft size={16} />All patients</button><PassportView patient={p} mode="doctor" /></div>);
}

function Queue() { const { me } = useDoc(); return <div><PageHeader title="Patient queue" sub="Update each patient’s status. Changes appear instantly on the patient’s screen." /><QueueTable doctorId={me.id} /></div>; }

function Appointments() {
  const { db, me, patientOf, setAppointmentStatus, checkIn, notify } = useDoc();
  const list = db.appointments.filter((a) => a.doctorId === me.id).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return (<div><PageHeader title="Appointments" sub="All appointments booked with you." /><Card>{list.length ? <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">When</th><th className="th">Patient</th><th className="th">Reason</th><th className="th">Status</th><th className="th" /></tr></thead><tbody>
    {list.map((a) => <tr key={a.id}><td className="td whitespace-nowrap font-semibold">{fmtDate(a.date)} · {a.time}</td><td className="td">{patientOf(a.patientId)?.name}</td><td className="td text-slate-500">{a.reason}</td><td className="td"><Status s={a.status} /></td>
      <td className="td"><div className="flex justify-end gap-1.5">{a.status === 'Scheduled' && a.date === today() && <button className="btn-ghost btn-sm" onClick={() => { checkIn(a.patientId, me.id); notify('Patient added to the queue.'); }}>Add to queue</button>}{a.status === 'Scheduled' && <button className="btn-ghost btn-sm" onClick={() => setAppointmentStatus(a.id, 'Completed')}>Complete</button>}</div></td></tr>)}</tbody></table></div> : <Empty icon={CalendarDays} title="No appointments" text="Booked appointments will appear here." />}</Card></div>);
}

export default { overview: Overview, patients: Patients, queue: Queue, appointments: Appointments };
