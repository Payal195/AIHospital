import { useEffect, useState } from 'react';
import { useStore } from './store.jsx';
import Shell, { NAV } from './Shell.jsx';
import { Toast, go } from './ui.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import PatientPages from './pages/Patient.jsx';
import DoctorPages from './pages/Doctor.jsx';
import AdminPages from './pages/Admin.jsx';

const usePath = () => {
  const [h, setH] = useState(window.location.hash || '#/');
  useEffect(() => { const f = () => setH(window.location.hash || '#/'); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  return h.replace(/^#/, '') || '/';
};

export default function App() {
  const { session } = useStore();
  const path = usePath();
  const [, root, page, param] = path.split('/');
  const inApp = root === 'app';

  useEffect(() => {
    if (inApp && !session) go('/login');
    if ((root === 'login' || root === 'register') && session) go('/app/overview');
  }, [inApp, root, session]);

  let view;
  if (inApp && session) {
    const valid = NAV[session.role].some(([id]) => id === page);
    const p = valid ? page : 'overview';
    const Pages = { patient: PatientPages, doctor: DoctorPages, admin: AdminPages }[session.role];
    const Comp = Pages[p];
    view = <Shell page={p}><Comp param={param} /></Shell>;
  } else if (root === 'login' || root === 'register') view = <Login mode={root} />;
  else view = <Landing />;

  return <>{view}<Toast /></>;
}
