import { useEffect, useRef, useState } from 'react';
import { Bot, Send, ShieldAlert, UserRound } from 'lucide-react';
import { go, Card } from '../ui.jsx';
import { useStore } from '../store.jsx';

const RULES = [
  [/(chest pain|can.?t breathe|difficulty breathing|unconscious|stroke|severe bleeding|overdose|suicid)/, 'This could be an emergency. Please call your local emergency number or go to the nearest emergency department right now. I cannot assess urgent symptoms.'],
  [/(diagnos|do i have|what disease|am i sick)/, 'I can’t diagnose conditions. A doctor needs to examine you. I can help you book an appointment, or explain a medical term you’ve been given.'],
  [/(prescribe|what medicine|which medicine|what drug|dose|dosage|should i take)/, 'I can’t recommend or prescribe medicines or doses. Please follow the instructions from your doctor or pharmacist. Your current prescriptions are under “Prescriptions”.'],
  [/(report|lab|test result|x-?ray)/, 'Your laboratory and imaging reports are under “Lab Reports” in the sidebar, and also inside your Health Passport on the “Reports” tab. Tap “View” on any report to see the values and the doctor’s summary.'],
  [/(passport)/, 'Your Digital Health Passport holds your blood group, allergies, conditions, medications, prescriptions, reports and visit history in one place. Only you and your assigned doctor can open it. Find it under “Health Passport”.'],
  [/(queue|wait|token|turn)/, 'Open “My Queue” to see your number, who is being served now and your estimated waiting time. It updates when your doctor changes the status.'],
  [/(appointment|book|schedule|see a doctor)/, 'Go to “Appointments”, pick a doctor, date and time slot, add a reason and confirm. If you book for today you are added to that doctor’s queue automatically.'],
  [/(hba1c|a1c)/, 'HbA1c is a blood test that shows your average blood sugar over about 3 months. Your doctor sets your personal target.'],
  [/(hypertension|blood pressure|bp)/, 'Hypertension means blood pressure that stays higher than normal. Over time it can strain the heart and blood vessels. Regular checks and your doctor’s plan are the key.'],
  [/(diabet|sugar|glucose)/, 'Diabetes is a condition where the body has trouble managing blood sugar. General habits that help include balanced meals, regular activity and taking prescribed medicines as directed. Your doctor can tailor this to you.'],
  [/(cholesterol|lipid|ldl|hdl)/, 'Cholesterol is a fatty substance in the blood. LDL is often called “bad” cholesterol and HDL “good” cholesterol. A lipid profile test measures them.'],
  [/(asthma|inhaler)/, 'Asthma is a condition where the airways become inflamed and narrow, causing wheeze or breathlessness. Your doctor decides which inhalers you need and how to use them.'],
  [/(allerg)/, 'An allergy is when the immune system over-reacts to something harmless, like dust or a food. Keeping your allergies listed in your Health Passport helps every doctor treat you safely.'],
  [/(migraine|headache)/, 'A migraine is a type of headache that is often throbbing and can come with nausea or light sensitivity. Keeping a trigger diary can help your doctor. If a headache is sudden and severe, seek urgent care.'],
  [/(thyroid|tsh)/, 'The thyroid is a gland in the neck that controls metabolism. TSH is a blood test that helps check how well it is working.'],
  [/(cbc|blood count|hemoglobin|haemoglobin)/, 'A complete blood count (CBC) measures red cells, white cells and platelets. Hemoglobin is the protein in red cells that carries oxygen.'],
  [/(sleep)/, 'General tip: most adults do well with 7–9 hours of regular sleep. If you often struggle to sleep, mention it to your doctor.'],
  [/(water|hydrat|diet|eat|exercise|healthy|fit)/, 'General health tips: drink water through the day, eat plenty of vegetables and fruit, move for about 30 minutes most days and get regular check-ups. For advice that fits your conditions, please ask your doctor.'],
  [/(fever|cold|flu|cough)/, 'Fever, cough and cold are common and often pass with rest and fluids. If symptoms are severe, last more than a few days, or you have breathing trouble, please see a doctor.'],
  [/(emergency contact|privacy|secure|who can see)/, 'Only you and your assigned doctor can open your records. Every blocked access attempt is logged for administrators.'],
  [/(hello|hi|hey|salam|assalam)/, 'Hello! I’m the AIHospital assistant. I can explain medical terms, help you find your reports, and guide you through the platform.'],
  [/(thank)/, 'You’re welcome! Is there anything else I can help you find?'],
];
const FALLBACK = 'I’m not sure about that one. I can explain common medical terms, help you find reports, appointments and your queue, and share general health tips. For anything about your own health, please ask your doctor.';
const SUGGEST = ['Where are my lab reports?', 'What is HbA1c?', 'How do I book an appointment?', 'What is my queue status?', 'What is hypertension?', 'Can you diagnose me?'];

export default function Assistant() {
  const { session } = useStore();
  const first = session.name.split(' ')[0];
  const [msgs, setMsgs] = useState([{ from: 'bot', t: `Welcome to AIHospital, ${first}. I can explain medical terms, help you find your reports and guide you around the platform. What would you like to know?` }]);
  const [text, setText] = useState(''); const [typing, setTyping] = useState(false); const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, typing]);
  const send = (q) => {
    q = q.trim(); if (!q || typing) return;
    setMsgs((m) => [...m, { from: 'me', t: q }]); setText(''); setTyping(true);
    const hit = RULES.find(([re]) => re.test(q.toLowerCase()));
    setTimeout(() => { setMsgs((m) => [...m, { from: 'bot', t: hit ? hit[1] : FALLBACK }]); setTyping(false); }, 700);
  };
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><ShieldAlert className="mt-0.5 shrink-0" size={20} /><p><b>Not a substitute for a doctor.</b> This assistant gives general information only. It does not diagnose conditions or prescribe medicines. In an emergency, call your local emergency number.</p></div>
      <Card className="flex h-[62vh] flex-col overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-100 bg-navy px-5 py-3 text-white"><div className="grid h-9 w-9 place-items-center rounded-full bg-white/15"><Bot size={20} /></div><div><p className="font-display text-sm font-bold">AIHospital Assistant</p><p className="text-xs text-sky-200">Demo mode · predefined responses</p></div></div>
        <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4" aria-live="polite">
          {msgs.map((m, i) => <div key={i} className={`flex gap-2 ${m.from === 'me' ? 'justify-end' : ''}`}>
            {m.from === 'bot' && <div className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-white"><Bot size={15} /></div>}
            <div className={`slide-in max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.from === 'me' ? 'rounded-br-sm bg-brand text-white' : 'rounded-bl-sm bg-white text-slate-700 shadow-sm'}`}>{m.t}</div>
            {m.from === 'me' && <div className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy text-white"><UserRound size={15} /></div>}</div>)}
          {typing && <div className="flex gap-2"><div className="grid h-7 w-7 place-items-center rounded-full bg-brand text-white"><Bot size={15} /></div><div className="rounded-2xl bg-white px-4 py-3 text-sm text-slate-400 shadow-sm">Typing…</div></div>}
          <div ref={end} />
        </div>
        <div className="border-t border-slate-100 p-3">
          <div className="mb-2 flex gap-2 overflow-x-auto pb-1">{SUGGEST.map((s) => <button key={s} onClick={() => send(s)} className="whitespace-nowrap rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white">{s}</button>)}</div>
          <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2"><input className="input" placeholder="Ask a general health question…" value={text} onChange={(e) => setText(e.target.value)} aria-label="Message" /><button className="btn-primary" aria-label="Send"><Send size={18} /></button></form>
        </div>
      </Card>
      <p className="mt-3 text-center text-xs text-slate-500">Looking for your records? <button className="font-semibold text-brand" onClick={() => go('/app/passport')}>Open your Health Passport</button></p>
    </div>
  );
}
