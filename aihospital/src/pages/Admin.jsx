import { useMemo, useState } from 'react';
import { Users, Stethoscope, CalendarDays, Ticket, Plus, Trash2, UserCheck, UserX, ShieldAlert, Activity, KeyRound, Lock } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts';
import { useStore, fmtDate, pad, timeAgo } from '../store.jsx';
import { today, dayOf } from '../data.js';
import { Card, CardHead, Stat, PageHeader, Status, Empty, Avatar, Badge, Modal, Field } from '../ui.jsx';

const COLORS = ['#0878C9', '#073763', '#5BB4F0', '#9CCFF5', '#0669AF', '#CFE6F8'];
const ChartBox = ({ children, h = 240 }) => <div style={{ height: h }} className="px-3 pb-4"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>;

function Overview() {
  const { db, doctorOf } = useStore();
  const qToday = db.queue.filter((q) => q.date === today());
  const perDoctor = db.doctors.map((d) => ({ name: d.name.replace('Dr. ', ''), appointments: db.appointments.filter((a) => a.doctorId === d.id && a.status !== 'Cancelled').length, patients: db.patients.filter((p) => p.doctorId === d.id).length }));
  const queueStatus = ['Waiting', 'In Progress', 'Completed'].map((s) => ({ name: s, value: qToday.filter((q) => q.status === s).length }));
  const week = useMemo(() => Array.from({ length: 8 }, (_, i) => { const d = dayOf(i - 5); return { day: new Date(d + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short' }), visits: db.appointments.filter((a) => a.date === d && a.status !== 'Cancelled').length }; }), [db.appointments]);
  const conds = Object.entries(db.patients.flatMap((p) => p.conditions).reduce((m, c) => ({ ...m, [c]: (m[c] || 0) + 1 }), {})).map(([name, value]) => ({ name, value })).slice(0, 6);
  const act = db.activity.slice(0, 6);
  return (<div><PageHeader title="Hospital overview" sub="Live statistics from patients, doctors, appointments and queues." />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat icon={Users} label="Registered patients" value={db.patients.length} hint={`${db.patients.filter((p) => p.status === 'active').length} active`} /><Stat icon={Stethoscope} label="Registered doctors" value={db.doctors.length} hint={`${db.doctors.filter((d) => d.status === 'pending').length} awaiting approval`} /><Stat icon={CalendarDays} label="Appointments today" value={db.appointments.filter((a) => a.date === today() && a.status === 'Scheduled').length} hint={`${db.appointments.length} in total`} /><Stat icon={Ticket} label="In queue now" value={qToday.filter((q) => q.status !== 'Completed').length} tone="navy" hint={`${qToday.filter((q) => q.status === 'Completed').length} completed`} /></div>
    <div className="mt-5 grid gap-5 lg:grid-cols-2">
      <Card><CardHead title="Appointments & patients per doctor" icon={Stethoscope} /><ChartBox><BarChart data={perDoctor}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" /><XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} tick={{ fontSize: 12 }} /><Tooltip /><Legend /><Bar dataKey="appointments" fill="#0878C9" radius={[6, 6, 0, 0]} /><Bar dataKey="patients" fill="#073763" radius={[6, 6, 0, 0]} /></BarChart></ChartBox></Card>
      <Card><CardHead title="Visits this week" icon={Activity} /><ChartBox><AreaChart data={week}><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0878C9" stopOpacity=".35" /><stop offset="100%" stopColor="#0878C9" stopOpacity="0" /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" /><XAxis dataKey="day" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} tick={{ fontSize: 12 }} /><Tooltip /><Area type="monotone" dataKey="visits" stroke="#0878C9" strokeWidth={2.5} fill="url(#g)" /></AreaChart></ChartBox></Card>
      <Card><CardHead title="Today’s queue status" icon={Ticket} /><ChartBox><PieChart><Pie data={queueStatus} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>{queueStatus.map((_, i) => <Cell key={i} fill={['#f59e0b', '#0878C9', '#10b981'][i]} />)}</Pie><Tooltip /><Legend /></PieChart></ChartBox></Card>
      <Card><CardHead title="Conditions across patients" icon={Users} /><ChartBox><PieChart><Pie data={conds} dataKey="value" nameKey="name" outerRadius={85}>{conds.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ChartBox></Card>
      <Card className="lg:col-span-2"><CardHead title="Recent hospital activity" icon={Activity} action={<a href="#/app/activity" className="text-xs font-semibold text-brand">View all</a>} /><ul className="divide-y divide-slate-100">{act.map((a) => <li key={a.id} className="flex items-center gap-3 px-5 py-3 text-sm"><Badge tone={a.type === 'security' ? 'red' : 'blue'}>{a.type}</Badge><span className="flex-1 text-slate-700">{a.text}</span><span className="whitespace-nowrap text-xs text-slate-400">{timeAgo(a.time)}</span></li>)}</ul></Card></div></div>);
}

function DoctorForm({ onClose }) {
  const { addDoctor, notify } = useStore();
  const [f, setF] = useState({ name: '', email: '', specialty: '', room: '', phone: '' }); const [err, setErr] = useState({});
  const submit = (e) => { e.preventDefault(); const x = {}; if (f.name.trim().length < 3) x.name = 'Enter the doctor’s full name.'; if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Enter a valid email.'; if (!f.specialty.trim()) x.specialty = 'Enter a specialty.'; setErr(x); if (Object.keys(x).length) return; const r = addDoctor(f); if (r.error) return setErr({ email: r.error }); notify('Doctor account created. Temporary password: doctor123'); onClose(); };
  return <form onSubmit={submit} noValidate className="space-y-4">
    <Field label="Full name" error={err.name}><input className={`input ${err.name ? 'input-err' : ''}`} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Dr. Full Name" /></Field>
    <Field label="Email" error={err.email}><input className={`input ${err.email ? 'input-err' : ''}`} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
    <div className="grid grid-cols-2 gap-3"><Field label="Specialty" error={err.specialty}><input className={`input ${err.specialty ? 'input-err' : ''}`} value={f.specialty} onChange={(e) => setF({ ...f, specialty: e.target.value })} /></Field><Field label="Room"><input className="input" value={f.room} onChange={(e) => setF({ ...f, room: e.target.value })} /></Field></div>
    <button className="btn-primary w-full">Create doctor account</button></form>;
}

function Doctors() {
  const { db, setDoctorStatus, removeDoctor, notify } = useStore(); const [add, setAdd] = useState(false);
  return (<div><PageHeader title="Doctors" sub="Create, approve, deactivate or remove doctor accounts." action={<button className="btn-primary" onClick={() => setAdd(true)}><Plus size={16} />Add doctor</button>} />
    <Card><div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Doctor</th><th className="th">Specialty</th><th className="th">Patients</th><th className="th">Status</th><th className="th" /></tr></thead><tbody>
      {db.doctors.map((d) => <tr key={d.id}><td className="td"><div className="flex items-center gap-3"><Avatar name={d.name} /><div><p className="font-semibold text-navy">{d.name}</p><p className="text-xs text-slate-500">{d.id} · {d.email}</p></div></div></td><td className="td">{d.specialty}<p className="text-xs text-slate-500">{d.room}</p></td><td className="td">{db.patients.filter((p) => p.doctorId === d.id).length}</td><td className="td"><Status s={d.status} /></td>
        <td className="td"><div className="flex justify-end gap-1.5">{d.status === 'pending' && <button className="btn-primary btn-sm" onClick={() => { setDoctorStatus(d.id, 'active'); notify(`${d.name} approved.`); }}><UserCheck size={14} />Approve</button>}
          {d.status === 'active' && <button className="btn-ghost btn-sm" onClick={() => setDoctorStatus(d.id, 'inactive')}><UserX size={14} />Deactivate</button>}{d.status === 'inactive' && <button className="btn-ghost btn-sm" onClick={() => setDoctorStatus(d.id, 'active')}>Reactivate</button>}
          <button className="btn-danger btn-sm" aria-label="Remove doctor" onClick={() => { if (db.patients.some((p) => p.doctorId === d.id)) return notify('Reassign this doctor’s patients before removing the account.', 'err'); removeDoctor(d.id); notify('Doctor removed.'); }}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div></Card>
    {add && <Modal title="Add doctor account" onClose={() => setAdd(false)}><DoctorForm onClose={() => setAdd(false)} /></Modal>}</div>);
}

function Patients() {
  const { db, doctorOf, setPatientStatus, removePatient, reassignDoctor, notify } = useStore(); const [q, setQ] = useState('');
  const list = db.patients.filter((p) => !q || (p.name + p.id).toLowerCase().includes(q.toLowerCase()));
  return (<div><PageHeader title="Patients" sub="Manage patient accounts. Administrators see account details only, never medical records." />
    <div className="mb-4 flex items-start gap-3 rounded-2xl bg-brand-50 p-4 text-sm text-navy"><Lock size={18} className="mt-0.5 shrink-0 text-brand" />Clinical data such as diagnoses, prescriptions and reports is hidden from administrators by design.</div>
    <Card><div className="p-4"><input className="input max-w-sm" placeholder="Search by name or ID…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search patients" /></div>
      <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Patient</th><th className="th">Contact</th><th className="th">Assigned doctor</th><th className="th">Status</th><th className="th" /></tr></thead><tbody>
        {list.map((p) => <tr key={p.id}><td className="td"><div className="flex items-center gap-3"><Avatar name={p.name} /><div><p className="font-semibold text-navy">{p.name}</p><p className="text-xs text-slate-500">{p.id} · {p.age} · {p.gender}</p></div></div></td><td className="td text-xs text-slate-500">{p.email}<br />{p.phone}</td>
          <td className="td"><select className="input !py-1.5 !text-xs" value={p.doctorId} onChange={(e) => { reassignDoctor(p.id, e.target.value); notify('Doctor assignment updated.'); }} aria-label="Assigned doctor">{db.doctors.filter((d) => d.status === 'active').map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></td><td className="td"><Status s={p.status} /></td>
          <td className="td"><div className="flex justify-end gap-1.5"><button className="btn-ghost btn-sm" onClick={() => setPatientStatus(p.id, p.status === 'active' ? 'inactive' : 'active')}>{p.status === 'active' ? 'Deactivate' : 'Reactivate'}</button><button className="btn-danger btn-sm" aria-label="Delete patient" onClick={() => { if (window.confirm(`Delete ${p.name} and all linked data?`)) { removePatient(p.id); notify('Patient account removed.'); } }}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div>
      {!list.length && <Empty icon={Users} title="No patients match" text="Try a different search." />}</Card></div>);
}

function Appointments() {
  const { db, patientOf, doctorOf } = useStore(); const [f, setF] = useState('All');
  const list = db.appointments.filter((a) => f === 'All' || a.status === f).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  return (<div><PageHeader title="Appointments" sub="All appointments across the hospital." action={<select className="input !w-auto" value={f} onChange={(e) => setF(e.target.value)} aria-label="Filter">{['All', 'Scheduled', 'Completed', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select>} />
    <Card><div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">ID</th><th className="th">When</th><th className="th">Patient</th><th className="th">Doctor</th><th className="th">Reason</th><th className="th">Status</th></tr></thead><tbody>
      {list.map((a) => <tr key={a.id}><td className="td text-xs text-slate-500">{a.id}</td><td className="td whitespace-nowrap font-semibold">{fmtDate(a.date)} · {a.time}</td><td className="td">{patientOf(a.patientId)?.name}</td><td className="td">{doctorOf(a.doctorId)?.name}</td><td className="td text-slate-500">{a.reason}</td><td className="td"><Status s={a.status} /></td></tr>)}</tbody></table></div></Card></div>);
}

function Queues() {
  const { db, patientOf } = useStore();
  return (<div><PageHeader title="Hospital queues" sub="Real-time queue status for every doctor. Doctors update these as they work." />
    <div className="grid gap-5 lg:grid-cols-3">{db.doctors.filter((d) => d.status === 'active').map((d) => { const rows = db.queue.filter((q) => q.doctorId === d.id && q.date === today()).sort((a, b) => a.number - b.number); const s = rows.find((r) => r.status === 'In Progress');
      return <Card key={d.id}><CardHead title={d.name} icon={Ticket} /><p className="-mt-2 px-5 pb-3 text-xs text-slate-500">{d.specialty} · Now serving <b className="text-navy">{s ? `#${pad(s.number)}` : '—'}</b></p>
        {rows.length ? <ul className="divide-y divide-slate-100">{rows.map((q) => <li key={q.id} className="flex items-center gap-3 px-5 py-2.5"><span className="font-display font-extrabold text-navy">#{pad(q.number)}</span><span className="flex-1 truncate text-sm">{patientOf(q.patientId)?.name}</span><Status s={q.status} /></li>)}</ul> : <Empty icon={Ticket} title="No queue" text="No patients today." />}</Card>; })}</div></div>);
}

const TYPE_TONE = { security: 'red', auth: 'slate', queue: 'amber', record: 'blue', appointment: 'blue', account: 'navy', info: 'slate' };
function ActivityPage() {
  const { db } = useStore(); const [t, setT] = useState('all');
  const list = db.activity.filter((a) => t === 'all' || a.type === t);
  const denied = db.activity.filter((a) => a.type === 'security').length;
  return (<div><PageHeader title="Activity & security" sub="Audit trail of important actions, including blocked access attempts." />
    <div className="grid gap-4 sm:grid-cols-3"><Stat icon={Activity} label="Logged events" value={db.activity.length} /><Stat icon={ShieldAlert} label="Blocked access attempts" value={denied} tone="navy" /><Stat icon={KeyRound} label="Access model" value="3 roles" hint="Patient · Doctor · Admin" /></div>
    <Card className="mt-5"><div className="flex flex-wrap gap-2 p-4">{['all', 'security', 'auth', 'queue', 'record', 'appointment', 'account'].map((x) => <button key={x} onClick={() => setT(x)} className={`rounded-full px-3 py-1 text-xs font-semibold ${t === x ? 'bg-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{x}</button>)}</div>
      {list.length ? <ul className="divide-y divide-slate-100">{list.map((a) => <li key={a.id} className={`flex flex-wrap items-center gap-3 px-5 py-3 text-sm ${a.type === 'security' ? 'bg-red-50/60' : ''}`}><Badge tone={TYPE_TONE[a.type] || 'slate'}>{a.type}</Badge><span className="min-w-0 flex-1 text-slate-700">{a.text}<span className="block text-xs text-slate-400">by {a.actor}</span></span><span className="whitespace-nowrap text-xs text-slate-400">{timeAgo(a.time)}</span></li>)}</ul> : <Empty icon={Activity} title="Nothing logged" text="Events of this type will appear here." />}</Card>
    <Card className="mt-5 p-5"><h3 className="font-display font-bold text-navy">What this prototype demonstrates</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600"><li>Patients can only open their own Health Passport.</li><li>Doctors can only open passports of their assigned patients.</li><li>Administrators manage accounts and statistics but cannot read clinical records.</li><li>Blocked attempts are logged here. Production needs server-side checks, encryption and certified compliance.</li></ul></Card></div>);
}

export default { overview: Overview, doctors: Doctors, patients: Patients, appointments: Appointments, queues: Queues, activity: ActivityPage };
