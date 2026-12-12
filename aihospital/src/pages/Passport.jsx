import { useMemo, useState } from 'react';
import { Droplets, AlertTriangle, HeartPulse, Pill, FlaskConical, Phone, Printer, Plus, Stethoscope, FileText, Upload, Pencil, ShieldCheck, ClipboardList } from 'lucide-react';
import { useStore, fmtDate } from '../store.jsx';
import { Card, CardHead, Badge, Status, Tabs, Modal, Field, Empty, Avatar } from '../ui.jsx';

const QR = ({ seed }) => {
  const cells = useMemo(() => { let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; return Array.from({ length: 49 }, (_, i) => { h = (h * 1664525 + 1013904223) >>> 0; const r = Math.floor(i / 7), c = i % 7; return (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2) || h % 100 < 48; }); }, [seed]);
  return <svg viewBox="0 0 7 7" className="h-20 w-20 rounded-lg bg-white p-1.5" aria-label="Passport QR (decorative)">{cells.map((on, i) => on && <rect key={i} x={i % 7} y={Math.floor(i / 7)} width="1" height="1" fill="#073763" />)}</svg>;
};

export function ReportModal({ r, onClose }) {
  return (
    <Modal title={r.title} onClose={onClose} wide>
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500"><Badge tone="blue">{r.type}</Badge>{fmtDate(r.date)} · {r.lab} · {r.id}</div>
      <p className="mt-4 rounded-xl bg-brand-50 p-4 text-sm text-navy"><b>Summary:</b> {r.summary}</p>
      {r.values?.length > 0 ? <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200"><table className="w-full"><thead><tr><th className="th">Test</th><th className="th">Result</th><th className="th">Reference</th><th className="th">Flag</th></tr></thead>
        <tbody>{r.values.map((v) => <tr key={v.name}><td className="td font-semibold">{v.name}</td><td className="td">{v.value}</td><td className="td text-slate-500">{v.range}</td><td className="td"><Status s={v.flag} /></td></tr>)}</tbody></table></div>
        : <p className="mt-4 text-sm text-slate-500">This is an image or imaging report. Detailed findings are in the summary above.</p>}
      <p className="mt-4 text-xs text-slate-500">Results should be interpreted by your doctor. The AI assistant can explain terms but cannot interpret results for diagnosis.</p>
      <button onClick={() => window.print()} className="btn-ghost mt-4"><Printer size={16} />Print report</button>
    </Modal>
  );
}

export const ReportList = ({ reports }) => {
  const [open, setOpen] = useState(null);
  if (!reports.length) return <Empty icon={FlaskConical} title="No reports yet" text="Lab and imaging reports will appear here as soon as they are uploaded." />;
  return (<>
    <ul className="divide-y divide-slate-100">{reports.map((r) => (
      <li key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand"><FlaskConical size={18} /></div>
        <div className="min-w-0 flex-1"><p className="font-semibold text-navy">{r.title}</p><p className="text-xs text-slate-500">{r.type} · {fmtDate(r.date)} · {r.lab}</p></div>
        {r.values?.some((v) => v.flag !== 'Normal') && <Badge tone="amber">Needs review</Badge>}
        <button onClick={() => setOpen(r)} className="btn-ghost btn-sm">View</button>
      </li>))}</ul>
    {open && <ReportModal r={open} onClose={() => setOpen(null)} />}
  </>);
};

export const RxList = ({ list }) => {
  const { doctorOf } = useStore();
  if (!list.length) return <Empty icon={Pill} title="No prescriptions" text="Prescriptions from your doctor will be listed here." />;
  return <div className="space-y-3 p-5 pt-0">{list.map((rx) => (
    <div key={rx.id} className="rounded-xl border border-slate-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-navy">{rx.id} · {fmtDate(rx.date)}</p><p className="text-xs text-slate-500">{doctorOf(rx.doctorId)?.name}</p></div>
      <ul className="mt-2 space-y-1.5">{rx.items.map((i, k) => <li key={k} className="flex flex-wrap gap-x-2 text-sm"><Pill size={15} className="mt-0.5 text-brand" /><b>{i.name}</b> {i.dose} · {i.freq}{i.duration ? ` · ${i.duration}` : ''}</li>)}</ul>
      {rx.notes && <p className="mt-2 text-xs text-slate-500">Note: {rx.notes}</p>}
    </div>))}</div>;
};

function DiagnosisForm({ onSave, onClose }) {
  const [f, setF] = useState({ title: '', notes: '' }); const [e, setE] = useState('');
  return <form noValidate onSubmit={(ev) => { ev.preventDefault(); if (f.title.trim().length < 3) return setE('Enter a diagnosis (at least 3 characters).'); onSave(f); onClose(); }} className="space-y-4">
    <Field label="Diagnosis" error={e}><input className={`input ${e ? 'input-err' : ''}`} value={f.title} onChange={(x) => setF({ ...f, title: x.target.value })} /></Field>
    <Field label="Clinical notes"><textarea rows="4" className="input" value={f.notes} onChange={(x) => setF({ ...f, notes: x.target.value })} /></Field>
    <button className="btn-primary w-full">Save diagnosis</button></form>;
}
function RxForm({ onSave, onClose }) {
  const blank = { name: '', dose: '', freq: '', duration: '' };
  const [items, setItems] = useState([{ ...blank }]); const [notes, setNotes] = useState(''); const [e, setE] = useState('');
  const set = (i, k, v) => setItems(items.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  return <form noValidate onSubmit={(ev) => { ev.preventDefault(); if (items.some((i) => !i.name.trim() || !i.dose.trim() || !i.freq.trim())) return setE('Each medicine needs a name, dose and frequency.'); onSave({ items, notes }); onClose(); }} className="space-y-4">
    {items.map((it, i) => <div key={i} className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3">
      <input className="input col-span-2" placeholder="Medicine name" value={it.name} onChange={(x) => set(i, 'name', x.target.value)} />
      <input className="input" placeholder="Dose (e.g. 500 mg)" value={it.dose} onChange={(x) => set(i, 'dose', x.target.value)} />
      <input className="input" placeholder="Frequency" value={it.freq} onChange={(x) => set(i, 'freq', x.target.value)} />
      <input className="input col-span-2" placeholder="Duration (e.g. 14 days)" value={it.duration} onChange={(x) => set(i, 'duration', x.target.value)} /></div>)}
    <button type="button" onClick={() => setItems([...items, { ...blank }])} className="btn-ghost btn-sm"><Plus size={14} />Add another medicine</button>
    <Field label="Instructions for the patient"><textarea rows="2" className="input" value={notes} onChange={(x) => setNotes(x.target.value)} /></Field>
    {e && <p className="text-xs font-semibold text-red-600" role="alert">{e}</p>}
    <button className="btn-primary w-full">Issue prescription</button></form>;
}
function ReportForm({ onSave, onClose }) {
  const [f, setF] = useState({ title: '', type: 'Laboratory', summary: '', file: '' }); const [e, setE] = useState('');
  return <form noValidate onSubmit={(ev) => { ev.preventDefault(); if (f.title.trim().length < 3 || f.summary.trim().length < 5) return setE('Add a report title and a short summary.'); onSave({ title: f.title, type: f.type, summary: f.summary + (f.file ? ` (File: ${f.file})` : '') }); onClose(); }} className="space-y-4">
    <Field label="Report title"><input className="input" value={f.title} onChange={(x) => setF({ ...f, title: x.target.value })} /></Field>
    <Field label="Type"><select className="input" value={f.type} onChange={(x) => setF({ ...f, type: x.target.value })}>{['Laboratory', 'Radiology', 'Cardiac', 'Pulmonary', 'Other'].map((t) => <option key={t}>{t}</option>)}</select></Field>
    <Field label="Summary of findings"><textarea rows="3" className="input" value={f.summary} onChange={(x) => setF({ ...f, summary: x.target.value })} /></Field>
    <Field label="Attach file (demo)" hint="The file name is recorded. Nothing is uploaded."><input type="file" className="input" onChange={(x) => setF({ ...f, file: x.target.files[0]?.name || '' })} /></Field>
    {e && <p className="text-xs font-semibold text-red-600" role="alert">{e}</p>}<button className="btn-primary w-full">Upload report</button></form>;
}
function EditForm({ p, onSave, onClose }) {
  const [f, setF] = useState({ blood: p.blood, allergies: p.allergies.join(', '), conditions: p.conditions.join(', '), medications: p.medications.map((m) => `${m.name} ${m.dose} – ${m.freq}`).join('\n'), notes: p.notes || '' });
  const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
  return <form noValidate onSubmit={(ev) => { ev.preventDefault(); onSave({ blood: f.blood, allergies: list(f.allergies), conditions: list(f.conditions), notes: f.notes }); onClose(); }} className="space-y-4">
    <Field label="Blood group"><select className="input" value={f.blood} onChange={(x) => setF({ ...f, blood: x.target.value })}>{['Unknown', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b}>{b}</option>)}</select></Field>
    <Field label="Allergies" hint="Separate with commas"><input className="input" value={f.allergies} onChange={(x) => setF({ ...f, allergies: x.target.value })} /></Field>
    <Field label="Medical conditions" hint="Separate with commas"><input className="input" value={f.conditions} onChange={(x) => setF({ ...f, conditions: x.target.value })} /></Field>
    <Field label="Doctor’s notes"><textarea rows="3" className="input" value={f.notes} onChange={(x) => setF({ ...f, notes: x.target.value })} /></Field>
    <button className="btn-primary w-full">Update record</button></form>;
}

export default function PassportView({ patient: p, mode = 'patient' }) {
  const { db, doctorOf, addDiagnosis, addPrescription, addReport, updatePatient } = useStore();
  const [tab, setTab] = useState('overview'); const [modal, setModal] = useState(null);
  const doc = mode === 'doctor';
  const reports = db.reports.filter((r) => r.patientId === p.id).sort((a, b) => b.date.localeCompare(a.date));
  const rx = db.prescriptions.filter((r) => r.patientId === p.id).sort((a, b) => b.date.localeCompare(a.date));
  const tabs = [['overview', 'Overview'], ['history', 'Medical history'], ['meds', 'Medications & Rx'], ['reports', `Reports (${reports.length})`], ['visits', 'Visits']].map(([id, label]) => ({ id, label }));
  const Row = ({ k, v }) => <div className="flex justify-between gap-3 border-b border-slate-100 py-2 text-sm last:border-0"><span className="text-slate-500">{k}</span><span className="text-right font-semibold text-navy">{v || '—'}</span></div>;

  return (
    <div>
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy to-brand p-6 text-white shadow-card sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar name={p.name} size="h-16 w-16 text-xl" dark />
          <div className="min-w-0 flex-1"><p className="flex items-center gap-1.5 text-xs font-semibold text-sky-200"><ShieldCheck size={14} />AIHospital Digital Health Passport</p>
            <h2 className="font-display text-2xl font-extrabold">{p.name}</h2><p className="text-sm text-sky-100">{p.id} · {p.age} yrs · {p.gender}</p></div>
          <QR seed={p.id} />
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-white/15 p-3"><p className="flex items-center gap-1.5 text-xs text-sky-100"><Droplets size={14} />Blood group</p><p className="font-display text-2xl font-extrabold">{p.blood}</p></div>
          <div className="rounded-xl bg-white/15 p-3"><p className="flex items-center gap-1.5 text-xs text-sky-100"><AlertTriangle size={14} />Allergies</p><p className="text-sm font-bold">{p.allergies.join(', ') || 'None recorded'}</p></div>
          <div className="rounded-xl bg-white/15 p-3"><p className="flex items-center gap-1.5 text-xs text-sky-100"><Phone size={14} />Emergency contact</p><p className="text-sm font-bold">{p.emergency?.name || '—'}{p.emergency?.relation ? ` (${p.emergency.relation})` : ''}</p><p className="text-xs text-sky-100">{p.emergency?.phone}</p></div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><Tabs tabs={tabs} value={tab} onChange={setTab} />
        <div className="flex flex-wrap gap-2 no-print">
          {doc && <><button className="btn-primary btn-sm" onClick={() => setModal('dx')}><Stethoscope size={14} />Add diagnosis</button><button className="btn-primary btn-sm" onClick={() => setModal('rx')}><Pill size={14} />Add prescription</button><button className="btn-ghost btn-sm" onClick={() => setModal('rep')}><Upload size={14} />Upload report</button><button className="btn-ghost btn-sm" onClick={() => setModal('edit')}><Pencil size={14} />Update record</button></>}
          <button className="btn-ghost btn-sm" onClick={() => window.print()}><Printer size={14} />Print</button></div></div>

      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        {tab === 'overview' && <>
          <Card><CardHead title="Patient information" icon={ClipboardList} /><div className="px-5 pb-5"><Row k="Patient ID" v={p.id} /><Row k="Date of birth" v={p.dob && fmtDate(p.dob)} /><Row k="Phone" v={p.phone} /><Row k="Email" v={p.email} /><Row k="Address" v={p.address} /><Row k="Assigned doctor" v={doctorOf(p.doctorId)?.name} /></div></Card>
          <Card><CardHead title="Medical conditions" icon={HeartPulse} /><div className="flex flex-wrap gap-2 px-5 pb-5">{p.conditions.length ? p.conditions.map((c) => <Badge key={c} tone="blue">{c}</Badge>) : <p className="text-sm text-slate-500">No conditions recorded.</p>}</div>
            <CardHead title="Current medications" icon={Pill} /><ul className="space-y-2 px-5 pb-5">{p.medications.length ? p.medications.map((m) => <li key={m.name} className="text-sm"><b className="text-navy">{m.name}</b> {m.dose} · <span className="text-slate-500">{m.freq}</span></li>) : <li className="text-sm text-slate-500">No active medications.</li>}</ul></Card>
          {p.notes && <Card className="lg:col-span-2"><CardHead title="Doctor’s notes" icon={FileText} /><p className="px-5 pb-5 text-sm text-slate-700">{p.notes}</p></Card>}</>}
        {tab === 'history' && <Card className="lg:col-span-2"><CardHead title="Previous diagnoses" icon={Stethoscope} />
          {p.diagnoses.length ? <ol className="space-y-4 px-5 pb-5">{p.diagnoses.map((d, i) => <li key={i} className="relative border-l-2 border-brand/30 pl-4"><span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-brand" /><p className="font-semibold text-navy">{d.title}</p><p className="text-xs text-slate-500">{fmtDate(d.date)} · {doctorOf(d.doctorId)?.name}</p>{d.notes && <p className="mt-1 text-sm text-slate-600">{d.notes}</p>}</li>)}</ol> : <Empty icon={Stethoscope} title="No diagnoses yet" text="Diagnoses added by your doctor will appear here." />}</Card>}
        {tab === 'meds' && <><Card><CardHead title="Current medications" icon={Pill} /><ul className="space-y-2 px-5 pb-5">{p.medications.map((m) => <li key={m.name} className="rounded-xl bg-slate-50 p-3 text-sm"><b className="text-navy">{m.name}</b> · {m.dose}<br /><span className="text-slate-500">{m.freq}</span></li>)}{!p.medications.length && <p className="text-sm text-slate-500">No active medications.</p>}</ul></Card>
          <Card><CardHead title="Previous prescriptions" icon={FileText} /><RxList list={rx} /></Card></>}
        {tab === 'reports' && <Card className="lg:col-span-2"><CardHead title="Laboratory & imaging reports" icon={FlaskConical} /><ReportList reports={reports} /></Card>}
        {tab === 'visits' && <Card className="lg:col-span-2"><CardHead title="Doctor visit history" icon={Stethoscope} />
          <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Date</th><th className="th">Doctor</th><th className="th">Reason</th><th className="th">Notes</th></tr></thead><tbody>
            {[...(p.visits || [])].sort((a, b) => b.date.localeCompare(a.date)).map((v, i) => <tr key={i}><td className="td whitespace-nowrap">{fmtDate(v.date)}</td><td className="td">{doctorOf(v.doctorId)?.name}</td><td className="td font-semibold">{v.reason}</td><td className="td text-slate-500">{v.notes}</td></tr>)}</tbody></table></div></Card>}
      </div>

      {modal === 'dx' && <Modal title="Add diagnosis" onClose={() => setModal(null)}><DiagnosisForm onSave={(x) => addDiagnosis(p.id, x)} onClose={() => setModal(null)} /></Modal>}
      {modal === 'rx' && <Modal title="Add prescription" onClose={() => setModal(null)} wide><RxForm onSave={(x) => addPrescription(p.id, x)} onClose={() => setModal(null)} /></Modal>}
      {modal === 'rep' && <Modal title="Upload report" onClose={() => setModal(null)}><ReportForm onSave={(x) => addReport(p.id, x)} onClose={() => setModal(null)} /></Modal>}
      {modal === 'edit' && <Modal title="Update patient record" onClose={() => setModal(null)}><EditForm p={p} onSave={(x) => updatePatient(p.id, x)} onClose={() => setModal(null)} /></Modal>}
    </div>
  );
}
