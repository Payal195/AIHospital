import { useState } from 'react';
import { LayoutDashboard, IdCard, CalendarDays, FlaskConical, Pill, Ticket, Bot, User, Users, Stethoscope, Activity, ShieldCheck, LogOut, Menu, X, ChevronDown, RefreshCw } from 'lucide-react';
import { useStore } from './store.jsx';
import { Brand, Avatar, Badge, go, Disclaimer } from './ui.jsx';

export const NAV = {
  patient: [
    ['overview', 'Overview', LayoutDashboard], ['passport', 'Health Passport', IdCard], ['appointments', 'Appointments', CalendarDays], ['queue', 'My Queue', Ticket],
    ['reports', 'Lab Reports', FlaskConical], ['prescriptions', 'Prescriptions', Pill], ['assistant', 'AI Assistant', Bot], ['profile', 'My Profile', User],
  ],
  doctor: [['overview', 'Overview', LayoutDashboard], ['patients', 'My Patients', Users], ['queue', 'Patient Queue', Ticket], ['appointments', 'Appointments', CalendarDays]],
  admin: [['overview', 'Overview', LayoutDashboard], ['doctors', 'Doctors', Stethoscope], ['patients', 'Patients', Users], ['appointments', 'Appointments', CalendarDays], ['queues', 'Hospital Queues', Ticket], ['activity', 'Activity & Security', ShieldCheck]],
};
const ROLE_LABEL = { patient: 'Patient', doctor: 'Doctor', admin: 'Administrator' };

export default function Shell({ page, children }) {
  const { session, logout, loginDemo, resetDemo } = useStore();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const nav = NAV[session.role];
  const switchRole = (r) => { setMenu(false); loginDemo(r); go('/app/overview'); };

  const Side = (
    <aside className="flex h-full w-64 flex-col bg-navy text-white">
      <div className="px-5 pt-5 pb-4"><Brand dark size="text-[17px]" /></div>
      <div className="mx-4 mb-3 rounded-xl bg-white/10 p-3"><div className="flex items-center gap-3"><Avatar name={session.name} dark /><div className="min-w-0"><p className="truncate text-sm font-semibold">{session.name}</p><p className="text-xs text-sky-200">{ROLE_LABEL[session.role]} · {session.id}</p></div></div></div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Main">
        {nav.map(([id, label, Icon]) => (
          <a key={id} href={`#/app/${id}`} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${page === id ? 'bg-white text-navy shadow' : 'text-sky-100/80 hover:bg-white/10 hover:text-white'}`}><Icon size={18} />{label}</a>
        ))}
      </nav>
      <div className="p-3"><button onClick={() => { logout(); go('/'); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-sky-100/80 hover:bg-white/10 hover:text-white"><LogOut size={18} />Sign out</button></div>
    </aside>
  );

  return (
    <div className="flex min-h-screen">
      <div className="fixed inset-y-0 left-0 z-30 hidden lg:block no-print">{Side}</div>
      {open && <div className="fixed inset-0 z-40 lg:hidden no-print"><div className="absolute inset-0 bg-navy/60" onClick={() => setOpen(false)} /><div className="relative h-full w-64">{Side}</div></div>}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-8 no-print">
          <button className="rounded-lg p-2 text-navy hover:bg-slate-100 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
          <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex"><ShieldCheck size={16} className="text-emerald-600" />Secure session · role-based access active</div>
          <div className="relative ml-auto">
            <button onClick={() => setMenu(!menu)} className="btn-ghost btn-sm"><RefreshCw size={14} />Demo: switch role<ChevronDown size={14} /></button>
            {menu && (
              <div className="slide-in absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                <p className="px-2 pb-1 pt-1 text-xs text-slate-500">Jump between demo accounts</p>
                {['patient', 'doctor', 'admin'].map((r) => <button key={r} onClick={() => switchRole(r)} className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm font-semibold text-navy hover:bg-brand-50">{ROLE_LABEL[r]} {session.role === r && <Badge tone="blue">current</Badge>}</button>)}
                <hr className="my-1" /><button onClick={() => { setMenu(false); resetDemo(); }} className="w-full rounded-lg px-2 py-2 text-left text-sm text-slate-600 hover:bg-slate-50">Reset demo data</button>
              </div>
            )}
          </div>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-8"><div className="mx-auto max-w-6xl">{children}<Disclaimer /></div></main>
      </div>
    </div>
  );
}
