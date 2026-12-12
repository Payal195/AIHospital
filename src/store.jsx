import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { seed, today, DEMO } from './data';

const KEY = 'aihospital_db_v1';
const SKEY = 'aihospital_session_v1';
const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

const load = () => { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) { /* ignore */ } return seed(); };
const uid = (p) => `${p}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
const nowTime = () => new Date().toTimeString().slice(0, 5);
const logTo = (d, actor, text, type = 'info') => ({ ...d, activity: [{ id: uid('A'), time: new Date().toISOString(), text, type, actor }, ...d.activity].slice(0, 100) });

export function StoreProvider({ children }) {
  const [db, setDb] = useState(load);
  const [session, setSession] = useState(() => { try { return JSON.parse(localStorage.getItem(SKEY)); } catch (e) { return null; } });
  const [toast, setToast] = useState(null);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* ignore */ } }, [db]);
  useEffect(() => { try { session ? localStorage.setItem(SKEY, JSON.stringify(session)) : localStorage.removeItem(SKEY); } catch (e) { /* ignore */ } }, [session]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);

  const notify = useCallback((msg, type = 'ok') => setToast({ msg, type, id: Date.now() }), []);
  const actor = session?.name || 'System';
  const log = (text, type) => setDb((d) => logTo(d, actor, text, type));
  const patientOf = (id) => db.patients.find((p) => p.id === id);
  const doctorOf = (id) => db.doctors.find((d) => d.id === id);

  // ---- Role-based access control -------------------------------------------------
  // Patients: own record only. Doctors: assigned patients only. Admins: no clinical data.
  const canAccess = (patientId, s = session) => {
    if (!s) return false;
    if (s.role === 'patient') return s.id === patientId;
    if (s.role === 'doctor') return patientOf(patientId)?.doctorId === s.id;
    return false;
  };
  const requestRecord = (patientId) => {
    const p = patientOf(patientId);
    if (p && canAccess(patientId)) return { ok: true, patient: p };
    setDb((d) => logTo(d, actor, `ACCESS DENIED: ${session?.role} tried to open record ${patientId}`, 'security'));
    return { denied: true, patient: p };
  };

  // ---- Auth ----------------------------------------------------------------------
  const signIn = (acct) => { setSession(acct); setDb((d) => logTo(d, acct.name, `Signed in as ${acct.role}`, 'auth')); return { ok: true, acct }; };
  const login = (email, password, role) => {
    email = email.trim().toLowerCase();
    if (role === 'admin') {
      if (db.admin.email === email && db.admin.password === password) return signIn({ role, id: 'ADMIN', name: db.admin.name });
    } else if (role === 'doctor') {
      const x = db.doctors.find((d) => d.email === email && d.password === password);
      if (x?.status === 'pending') return { error: 'This doctor account is waiting for administrator approval.' };
      if (x?.status === 'inactive') return { error: 'This account has been deactivated by an administrator.' };
      if (x) return signIn({ role, id: x.id, name: x.name });
    } else {
      const x = db.patients.find((p) => p.email === email && p.password === password);
      if (x?.status === 'inactive') return { error: 'This account has been deactivated by an administrator.' };
      if (x) return signIn({ role, id: x.id, name: x.name });
    }
    return { error: 'Incorrect email or password for the selected role.' };
  };
  const loginDemo = (role) => login(DEMO[role].email, DEMO[role].password, role);
  const logout = () => { setDb((d) => logTo(d, actor, 'Signed out', 'auth')); setSession(null); };

  const register = (role, f) => {
    const email = f.email.trim().toLowerCase();
    if (db.patients.some((p) => p.email === email) || db.doctors.some((d) => d.email === email) || db.admin.email === email) return { error: 'An account with this email already exists.' };
    if (role === 'doctor') {
      const id = `D-${201 + db.doctors.length}`;
      setDb((d) => logTo({ ...d, doctors: [...d.doctors, { id, name: f.name, specialty: f.specialty || 'General Medicine', room: 'Unassigned', email, password: f.password, phone: f.phone || '', status: 'pending', hours: '09:00 – 15:00' }] }, f.name, `Doctor registration submitted (${id}) – awaiting approval`, 'account'));
      return { ok: true, pending: true };
    }
    const id = `AIH-P-${1001 + db.patients.length}`;
    const np = { id, name: f.name, email, password: f.password, age: Number(f.age) || 0, gender: f.gender || 'Not specified', dob: '', phone: f.phone || '', address: '', blood: 'Unknown', allergies: [], conditions: [], doctorId: db.doctors.find((x) => x.status === 'active')?.id, emergency: { name: '', relation: '', phone: '' }, medications: [], diagnoses: [], visits: [], status: 'active', registered: today(), notes: '' };
    setDb((d) => logTo({ ...d, patients: [...d.patients, np] }, f.name, `New patient registered (${id})`, 'account'));
    return signIn({ role: 'patient', id, name: f.name });
  };

  // ---- Appointments & queue ------------------------------------------------------
  const addQ = (d, patientId, doctorId) => {
    if (d.queue.some((q) => q.patientId === patientId && q.doctorId === doctorId && q.date === today() && q.status !== 'Completed')) return d;
    const number = d.queue.filter((q) => q.doctorId === doctorId && q.date === today()).length + 1;
    return { ...d, queue: [...d.queue, { id: uid('Q'), patientId, doctorId, number, status: 'Waiting', date: today(), checkIn: nowTime() }] };
  };
  const bookAppointment = ({ patientId, doctorId, date, time, reason }) => {
    if (db.appointments.some((a) => a.doctorId === doctorId && a.date === date && a.time === time && a.status === 'Scheduled')) return { error: 'That time slot is already taken. Please choose another.' };
    const apt = { id: uid('APT'), patientId, doctorId, date, time, reason, status: 'Scheduled' };
    setDb((d) => { let n = logTo({ ...d, appointments: [apt, ...d.appointments] }, actor, `Appointment ${apt.id} booked with ${doctorOf(doctorId)?.name} for ${date} ${time}`, 'appointment'); if (date === today()) n = addQ(n, patientId, doctorId); return n; });
    return { ok: true, apt };
  };
  const setAppointmentStatus = (id, status) => setDb((d) => logTo({ ...d, appointments: d.appointments.map((a) => (a.id === id ? { ...a, status } : a)) }, actor, `Appointment ${id} marked ${status}`, 'appointment'));
  const checkIn = (patientId, doctorId) => setDb((d) => logTo(addQ(d, patientId, doctorId), actor, `${patientOf(patientId)?.name} checked in to the queue`, 'queue'));

  const setQueueStatus = (id, status) => setDb((d) => {
    const q = d.queue.find((x) => x.id === id);
    return logTo({ ...d, queue: d.queue.map((x) => (x.id === id ? { ...x, status } : x)) }, actor, `Queue #${String(q.number).padStart(2, '0')} (${patientOf(q.patientId)?.name}) → ${status}`, 'queue');
  });
  const callNext = (doctorId) => setDb((d) => {
    const mine = d.queue.filter((q) => q.doctorId === doctorId && q.date === today());
    const next = mine.filter((q) => q.status === 'Waiting').sort((a, b) => a.number - b.number)[0];
    if (!next && !mine.some((q) => q.status === 'In Progress')) return d;
    const queue = d.queue.map((q) => (q.doctorId === doctorId && q.date === today() && q.status === 'In Progress' ? { ...q, status: 'Completed' } : q.id === next?.id ? { ...q, status: 'In Progress' } : q));
    return logTo({ ...d, queue }, actor, next ? `Now serving queue #${String(next.number).padStart(2, '0')} (${patientOf(next.patientId)?.name})` : 'Queue finished for today', 'queue');
  });
  // estimated wait in minutes for a queue entry (10 min per waiting patient ahead, 5 min left on current)
  const waitFor = (q) => d0(db.queue, q);

  // ---- Clinical records (doctors only, assigned patients only) ----------------------
  const guard = (patientId) => { if (session?.role !== 'doctor' || !canAccess(patientId)) { notify('Access denied: you can only change records of your assigned patients.', 'err'); return false; } return true; };
  const addDiagnosis = (patientId, { title, notes }) => {
    if (!guard(patientId)) return;
    const entry = { date: today(), doctorId: session.id, title, notes };
    setDb((d) => logTo({ ...d, patients: d.patients.map((p) => (p.id === patientId ? { ...p, diagnoses: [entry, ...p.diagnoses], visits: [{ date: today(), doctorId: session.id, reason: title, notes }, ...(p.visits || [])] } : p)) }, actor, `Diagnosis "${title}" added to ${patientId}`, 'record'));
    notify('Diagnosis saved to the health passport.');
  };
  const addPrescription = (patientId, { items, notes }) => {
    if (!guard(patientId)) return;
    const rx = { id: uid('RX'), patientId, doctorId: session.id, date: today(), items, notes };
    setDb((d) => logTo({ ...d, prescriptions: [rx, ...d.prescriptions], patients: d.patients.map((p) => (p.id === patientId ? { ...p, medications: [...p.medications.filter((m) => !items.some((i) => i.name.toLowerCase() === m.name.toLowerCase())), ...items.map((i) => ({ name: i.name, dose: i.dose, freq: i.freq }))] } : p)) }, actor, `Prescription ${rx.id} issued to ${patientId}`, 'record'));
    notify('Prescription issued and added to current medications.');
  };
  const addReport = (patientId, r) => {
    if (!guard(patientId)) return;
    const rep = { id: uid('LAB'), patientId, date: today(), lab: 'Uploaded by doctor', values: [], ...r };
    setDb((d) => logTo({ ...d, reports: [rep, ...d.reports] }, actor, `Report "${r.title}" uploaded for ${patientId}`, 'record'));
    notify('Report uploaded.');
  };
  const updatePatient = (patientId, patch, own = false) => {
    if (!own && !guard(patientId)) return;
    setDb((d) => logTo({ ...d, patients: d.patients.map((p) => (p.id === patientId ? { ...p, ...patch } : p)) }, actor, `Record ${patientId} updated`, 'record'));
    notify('Record updated.');
  };

  // ---- Admin ----------------------------------------------------------------------
  const addDoctor = (f) => {
    const email = f.email.trim().toLowerCase();
    if (db.doctors.some((d) => d.email === email)) return { error: 'A doctor with this email already exists.' };
    const id = `D-${201 + db.doctors.length}`;
    setDb((d) => logTo({ ...d, doctors: [...d.doctors, { id, name: f.name, specialty: f.specialty, room: f.room || 'Unassigned', email, password: 'doctor123', phone: f.phone || '', status: 'active', hours: '09:00 – 15:00' }] }, actor, `Doctor account created: ${f.name}`, 'account'));
    return { ok: true };
  };
  const setDoctorStatus = (id, status) => setDb((d) => logTo({ ...d, doctors: d.doctors.map((x) => (x.id === id ? { ...x, status } : x)) }, actor, `Doctor ${id} set to ${status}`, 'account'));
  const removeDoctor = (id) => setDb((d) => logTo({ ...d, doctors: d.doctors.filter((x) => x.id !== id) }, actor, `Doctor ${id} removed`, 'account'));
  const setPatientStatus = (id, status) => setDb((d) => logTo({ ...d, patients: d.patients.map((x) => (x.id === id ? { ...x, status } : x)) }, actor, `Patient ${id} set to ${status}`, 'account'));
  const removePatient = (id) => setDb((d) => logTo({ ...d, patients: d.patients.filter((x) => x.id !== id), appointments: d.appointments.filter((a) => a.patientId !== id), queue: d.queue.filter((q) => q.patientId !== id), reports: d.reports.filter((r) => r.patientId !== id), prescriptions: d.prescriptions.filter((r) => r.patientId !== id) }, actor, `Patient account ${id} removed`, 'account'));
  const reassignDoctor = (patientId, doctorId) => setDb((d) => logTo({ ...d, patients: d.patients.map((p) => (p.id === patientId ? { ...p, doctorId } : p)) }, actor, `Patient ${patientId} assigned to ${doctorId}`, 'account'));
  const resetDemo = () => { setDb(seed()); notify('Demo data restored.'); };

  const value = { db, session, toast, notify, patientOf, doctorOf, canAccess, requestRecord, login, loginDemo, logout, register, bookAppointment, setAppointmentStatus, checkIn, setQueueStatus, callNext, waitFor, addDiagnosis, addPrescription, addReport, updatePatient, addDoctor, setDoctorStatus, removeDoctor, setPatientStatus, removePatient, reassignDoctor, resetDemo, log };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function d0(queue, q) {
  const ahead = queue.filter((x) => x.doctorId === q.doctorId && x.date === q.date && x.number < q.number && x.status !== 'Completed');
  return ahead.reduce((m, x) => m + (x.status === 'In Progress' ? 5 : 10), 0);
}
export const pad = (n) => String(n).padStart(2, '0');
export const fmtDate = (s) => (s ? new Date(s + (s.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
export const timeAgo = (iso) => { const m = Math.max(1, Math.round((Date.now() - new Date(iso)) / 60000)); if (m < 60) return `${m} min ago`; if (m < 1440) return `${Math.round(m / 60)} h ago`; return `${Math.round(m / 1440)} d ago`; };
