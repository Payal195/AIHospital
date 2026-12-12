import { useEffect } from 'react';
import { X, ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useStore } from './store.jsx';

export const go = (path) => { window.location.hash = path; window.scrollTo(0, 0); };

export const Logo = ({ className = 'h-9', full = false }) => (
  <img src={full ? '/logo-full.png' : '/logo-mark.png'} alt="AIHospital" className={className} draggable="false" />
);
export const Brand = ({ dark = false, size = 'text-lg' }) => (
  <a href="#/" className="flex items-center gap-2.5">
    <span className={`rounded-xl p-1.5 ${dark ? 'bg-white' : ''}`}><Logo className="h-8 w-auto" /></span>
    <span className={`font-display font-extrabold ${size} ${dark ? 'text-white' : 'text-navy'}`}>AI<span className={dark ? 'text-sky-300' : 'text-brand'}>Hospital</span></span>
  </a>
);

const TONES = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200', blue: 'bg-brand-50 text-brand-600 ring-brand/25', amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  red: 'bg-red-50 text-red-700 ring-red-200', slate: 'bg-slate-100 text-slate-600 ring-slate-200', navy: 'bg-navy text-white ring-navy',
};
export const Badge = ({ tone = 'slate', children, className = '' }) => <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${TONES[tone]} ${className}`}>{children}</span>;
const STATUS_TONE = { Completed: 'green', 'In Progress': 'blue', Waiting: 'amber', Scheduled: 'blue', Cancelled: 'slate', active: 'green', pending: 'amber', inactive: 'slate', Normal: 'green', High: 'red', Low: 'amber' };
export const Status = ({ s }) => <Badge tone={STATUS_TONE[s] || 'slate'}>{s === 'In Progress' && <span className="h-1.5 w-1.5 rounded-full bg-brand pulse-ring" />}{s[0].toUpperCase() + s.slice(1)}</Badge>;

export const Card = ({ className = '', children }) => <div className={`card ${className}`}>{children}</div>;
export const CardHead = ({ title, icon: Icon, action }) => (
  <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
    <h3 className="flex items-center gap-2 font-display text-[15px] font-bold text-navy">{Icon && <Icon size={18} className="text-brand" />}{title}</h3>{action}
  </div>
);
export const Stat = ({ icon: Icon, label, value, hint, tone = 'brand' }) => (
  <Card className="p-5 flex items-start gap-4">
    <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tone === 'navy' ? 'bg-navy text-white' : 'bg-brand-50 text-brand'}`}><Icon size={22} /></div>
    <div className="min-w-0"><p className="text-xs font-semibold text-slate-500">{label}</p><p className="font-display text-2xl font-extrabold text-navy leading-tight">{value}</p>{hint && <p className="text-xs text-slate-500 mt-0.5">{hint}</p>}</div>
  </Card>
);
export const PageHeader = ({ title, sub, action }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div><h1 className="font-display text-2xl font-extrabold text-navy">{title}</h1>{sub && <p className="mt-1 text-sm text-slate-500 max-w-2xl">{sub}</p>}</div>{action}
  </div>
);
export const Empty = ({ icon: Icon, title, text, action }) => (
  <div className="flex flex-col items-center py-12 px-6 text-center">
    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand"><Icon size={26} /></div>
    <p className="mt-4 font-display font-bold text-navy">{title}</p><p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>{action && <div className="mt-4">{action}</div>}
  </div>
);
export const Avatar = ({ name = '?', size = 'h-10 w-10 text-sm', dark }) => (
  <span className={`grid shrink-0 place-items-center rounded-full font-display font-bold ${size} ${dark ? 'bg-white/15 text-white' : 'bg-brand-50 text-brand'}`}>{name.replace(/^Dr\.\s*/, '').split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
);
export const Field = ({ label, error, children, hint }) => (
  <div><label className="label">{label}</label>{children}{hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}{error && <p className="mt-1 text-xs font-semibold text-red-600" role="alert">{error}</p>}</div>
);
export const Tabs = ({ tabs, value, onChange }) => (
  <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 no-print" role="tablist">
    {tabs.map((t) => <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)} className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition ${value === t.id ? 'bg-white text-navy shadow-sm' : 'text-slate-500 hover:text-navy'}`}>{t.label}</button>)}
  </div>
);

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => { const h = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4 backdrop-blur-sm no-print" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" className={`slide-in max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white shadow-2xl ${wide ? 'max-w-2xl' : 'max-w-md'}`}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><h3 className="font-display font-bold text-navy">{title}</h3><button onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
export const AccessDenied = ({ onClose, detail }) => (
  <Modal title="Access denied" onClose={onClose}>
    <div className="text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600"><ShieldAlert size={28} /></div>
      <p className="mt-4 font-display font-bold text-navy">This record is protected</p>
      <p className="mt-2 text-sm text-slate-600">{detail}</p>
      <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">The attempt was recorded in the security log that administrators can review.</p>
      <button onClick={onClose} className="btn-primary mt-5 w-full">Back to my dashboard</button></div>
  </Modal>
);
export function Toast() {
  const { toast } = useStore();
  if (!toast) return null;
  const err = toast.type === 'err';
  return (
    <div key={toast.id} className="slide-in fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 px-4 no-print" role="status">
      <div className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${err ? 'bg-red-600' : 'bg-navy'}`}>{err ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} className="text-emerald-300" />}{toast.msg}</div>
    </div>
  );
}
export const Disclaimer = () => (
  <p className="mt-6 text-center text-xs text-slate-400">AIHospital is a university prototype that demonstrates privacy and role-based access controls. It is not a production-certified healthcare system and uses fictional data only.</p>
);
