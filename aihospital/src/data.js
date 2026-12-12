// All data below is fictional demo data. No real patient information is used.
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
export const today = () => day(0);
export const dayOf = day;

export const DEMO = {
  patient: { email: 'sara.khan@aihospital.demo', password: 'patient123' },
  doctor: { email: 'dr.ahmed@aihospital.demo', password: 'doctor123' },
  admin: { email: 'admin@aihospital.demo', password: 'admin123' },
};

const P = (o) => ({ password: 'patient123', status: 'active', registered: day(-90), notes: '', ...o });

export const seed = () => ({
  admin: { name: 'Maryam Farooq', email: 'admin@aihospital.demo', password: 'admin123', title: 'Hospital Administrator' },
  doctors: [
    { id: 'D-201', name: 'Dr. Ahmed Siddiqui', specialty: 'General Medicine', room: 'Room 12', email: 'dr.ahmed@aihospital.demo', password: 'doctor123', phone: '+92 300 1110201', status: 'active', hours: '09:00 – 15:00' },
    { id: 'D-202', name: 'Dr. Nadia Hussain', specialty: 'Pediatrics & Respiratory', room: 'Room 08', email: 'dr.nadia@aihospital.demo', password: 'doctor123', phone: '+92 300 1110202', status: 'active', hours: '10:00 – 16:00' },
    { id: 'D-203', name: 'Dr. Imran Qureshi', specialty: 'Cardiology', room: 'Room 21', email: 'dr.imran@aihospital.demo', password: 'doctor123', phone: '+92 300 1110203', status: 'active', hours: '08:00 – 14:00' },
  ],
  patients: [
    P({ id: 'AIH-P-1001', name: 'Sara Khan', email: 'sara.khan@aihospital.demo', age: 34, gender: 'Female', dob: '1992-03-14', phone: '+92 321 5550101', address: 'Block 5, Clifton, Karachi', blood: 'B+', allergies: ['Penicillin', 'Peanuts'], conditions: ['Type 2 Diabetes', 'Hypertension'], doctorId: 'D-201',
      emergency: { name: 'Imran Khan', relation: 'Husband', phone: '+92 300 5550199' },
      medications: [{ name: 'Metformin', dose: '500 mg', freq: 'Twice daily' }, { name: 'Amlodipine', dose: '5 mg', freq: 'Once daily' }],
      diagnoses: [{ date: day(-200), title: 'Type 2 Diabetes Mellitus', doctorId: 'D-201', notes: 'HbA1c above target. Started on Metformin and diet plan.' }, { date: day(-60), title: 'Essential Hypertension', doctorId: 'D-201', notes: 'Readings averaging 148/92 mmHg. Started Amlodipine.' }] }),
    P({ id: 'AIH-P-1002', name: 'Ali Raza', email: 'ali.raza@aihospital.demo', age: 45, gender: 'Male', dob: '1981-07-22', phone: '+92 333 5550102', address: 'Gulshan-e-Iqbal, Karachi', blood: 'O+', allergies: ['None known'], conditions: ['Asthma'], doctorId: 'D-202',
      emergency: { name: 'Hina Raza', relation: 'Wife', phone: '+92 300 5550198' },
      medications: [{ name: 'Salbutamol inhaler', dose: '100 mcg', freq: 'As needed' }, { name: 'Budesonide inhaler', dose: '200 mcg', freq: 'Twice daily' }],
      diagnoses: [{ date: day(-400), title: 'Mild persistent asthma', doctorId: 'D-202', notes: 'Triggered by dust and cold air. Inhaler technique reviewed.' }] }),
    P({ id: 'AIH-P-1003', name: 'Ayesha Malik', email: 'ayesha.malik@aihospital.demo', age: 28, gender: 'Female', dob: '1998-11-02', phone: '+92 345 5550103', address: 'DHA Phase 6, Karachi', blood: 'A+', allergies: ['Latex'], conditions: ['Migraine'], doctorId: 'D-201',
      emergency: { name: 'Sadia Malik', relation: 'Sister', phone: '+92 300 5550197' },
      medications: [{ name: 'Sumatriptan', dose: '50 mg', freq: 'At onset of migraine' }],
      diagnoses: [{ date: day(-30), title: 'Migraine without aura', doctorId: 'D-201', notes: 'Episodes 2–3 times a month. Trigger diary advised.' }] }),
    P({ id: 'AIH-P-1004', name: 'Hamza Sheikh', email: 'hamza.sheikh@aihospital.demo', age: 62, gender: 'Male', dob: '1964-01-30', phone: '+92 300 5550104', address: 'North Nazimabad, Karachi', blood: 'AB-', allergies: ['Sulfa drugs'], conditions: ['Coronary artery disease', 'High cholesterol'], doctorId: 'D-203',
      emergency: { name: 'Bilal Sheikh', relation: 'Son', phone: '+92 300 5550196' },
      medications: [{ name: 'Atorvastatin', dose: '40 mg', freq: 'Once nightly' }, { name: 'Aspirin', dose: '75 mg', freq: 'Once daily' }, { name: 'Bisoprolol', dose: '2.5 mg', freq: 'Once daily' }],
      diagnoses: [{ date: day(-500), title: 'Coronary artery disease', doctorId: 'D-203', notes: 'Stent placed in 2023. Under routine follow-up.' }, { date: day(-45), title: 'Hyperlipidemia', doctorId: 'D-203', notes: 'LDL above target. Statin dose increased.' }] }),
    P({ id: 'AIH-P-1005', name: 'Fatima Noor', email: 'fatima.noor@aihospital.demo', age: 8, gender: 'Female', dob: '2018-05-19', phone: '+92 301 5550105', address: 'Bahadurabad, Karachi', blood: 'O-', allergies: ['Dust mites'], conditions: ['Seasonal allergic rhinitis'], doctorId: 'D-202',
      emergency: { name: 'Noor Muhammad', relation: 'Father', phone: '+92 300 5550195' },
      medications: [{ name: 'Cetirizine syrup', dose: '5 mg', freq: 'Once daily in season' }],
      diagnoses: [{ date: day(-20), title: 'Seasonal allergic rhinitis', doctorId: 'D-202', notes: 'Sneezing and itchy eyes. Avoid dust exposure.' }] }),
    P({ id: 'AIH-P-1006', name: 'Usman Tariq', email: 'usman.tariq@aihospital.demo', age: 51, gender: 'Male', dob: '1975-09-09', phone: '+92 322 5550106', address: 'PECHS, Karachi', blood: 'B-', allergies: ['None known'], conditions: ['Lower back pain'], doctorId: 'D-201',
      emergency: { name: 'Rabia Tariq', relation: 'Wife', phone: '+92 300 5550194' },
      medications: [{ name: 'Naproxen', dose: '250 mg', freq: 'Twice daily after meals, 5 days' }],
      diagnoses: [{ date: day(-10), title: 'Mechanical lower back pain', doctorId: 'D-201', notes: 'Physiotherapy referral. Avoid heavy lifting.' }] }),
    P({ id: 'AIH-P-1007', name: 'Zara Bukhari', email: 'zara.bukhari@aihospital.demo', age: 39, gender: 'Female', dob: '1987-12-12', phone: '+92 316 5550107', address: 'Defence View, Karachi', blood: 'A-', allergies: ['Ibuprofen'], conditions: ['Hypothyroidism'], doctorId: 'D-201',
      emergency: { name: 'Hassan Bukhari', relation: 'Brother', phone: '+92 300 5550193' },
      medications: [{ name: 'Levothyroxine', dose: '75 mcg', freq: 'Once daily, empty stomach' }],
      diagnoses: [{ date: day(-150), title: 'Primary hypothyroidism', doctorId: 'D-201', notes: 'TSH elevated. Levothyroxine started.' }] }),
  ].map((p) => ({ ...p, visits: p.diagnoses.map((d) => ({ date: d.date, doctorId: d.doctorId, reason: d.title, notes: d.notes })).concat([{ date: day(-7), doctorId: p.doctorId, reason: 'Routine follow-up', notes: 'Condition stable. Continue current plan.' }]) })),
  appointments: [
    { id: 'APT-001', patientId: 'AIH-P-1001', doctorId: 'D-201', date: day(0), time: '10:30', reason: 'Diabetes follow-up', status: 'Scheduled' },
    { id: 'APT-002', patientId: 'AIH-P-1001', doctorId: 'D-203', date: day(6), time: '11:00', reason: 'Blood pressure review', status: 'Scheduled' },
    { id: 'APT-003', patientId: 'AIH-P-1003', doctorId: 'D-201', date: day(0), time: '10:00', reason: 'Migraine review', status: 'Scheduled' },
    { id: 'APT-004', patientId: 'AIH-P-1002', doctorId: 'D-202', date: day(0), time: '11:30', reason: 'Asthma check-up', status: 'Scheduled' },
    { id: 'APT-005', patientId: 'AIH-P-1004', doctorId: 'D-203', date: day(0), time: '09:30', reason: 'Cholesterol follow-up', status: 'Scheduled' },
    { id: 'APT-006', patientId: 'AIH-P-1005', doctorId: 'D-202', date: day(0), time: '10:30', reason: 'Allergy review', status: 'Scheduled' },
    { id: 'APT-007', patientId: 'AIH-P-1006', doctorId: 'D-201', date: day(-7), time: '09:00', reason: 'Back pain', status: 'Completed' },
    { id: 'APT-008', patientId: 'AIH-P-1007', doctorId: 'D-201', date: day(2), time: '12:00', reason: 'Thyroid review', status: 'Scheduled' },
    { id: 'APT-009', patientId: 'AIH-P-1002', doctorId: 'D-202', date: day(-14), time: '14:00', reason: 'Cough', status: 'Completed' },
    { id: 'APT-010', patientId: 'AIH-P-1004', doctorId: 'D-203', date: day(-3), time: '10:00', reason: 'ECG', status: 'Completed' },
    { id: 'APT-011', patientId: 'AIH-P-1003', doctorId: 'D-201', date: day(-5), time: '13:00', reason: 'Headache', status: 'Cancelled' },
  ],
  queue: [
    { id: 'Q-1', patientId: 'AIH-P-1006', doctorId: 'D-201', number: 1, status: 'Completed', date: today(), checkIn: '09:05' },
    { id: 'Q-2', patientId: 'AIH-P-1003', doctorId: 'D-201', number: 2, status: 'In Progress', date: today(), checkIn: '09:40' },
    { id: 'Q-3', patientId: 'AIH-P-1007', doctorId: 'D-201', number: 3, status: 'Waiting', date: today(), checkIn: '09:52' },
    { id: 'Q-4', patientId: 'AIH-P-1001', doctorId: 'D-201', number: 4, status: 'Waiting', date: today(), checkIn: '10:05' },
    { id: 'Q-5', patientId: 'AIH-P-1005', doctorId: 'D-202', number: 1, status: 'In Progress', date: today(), checkIn: '09:55' },
    { id: 'Q-6', patientId: 'AIH-P-1002', doctorId: 'D-202', number: 2, status: 'Waiting', date: today(), checkIn: '10:10' },
    { id: 'Q-7', patientId: 'AIH-P-1004', doctorId: 'D-203', number: 1, status: 'Waiting', date: today(), checkIn: '09:20' },
  ],
  reports: [
    { id: 'LAB-301', patientId: 'AIH-P-1001', title: 'HbA1c & Fasting Glucose', type: 'Laboratory', date: day(-14), lab: 'AIH Central Lab', summary: 'Blood sugar control is above target. Doctor review recommended.', values: [{ name: 'HbA1c', value: '7.4 %', range: '4.0 – 5.6 %', flag: 'High' }, { name: 'Fasting glucose', value: '138 mg/dL', range: '70 – 100 mg/dL', flag: 'High' }] },
    { id: 'LAB-302', patientId: 'AIH-P-1001', title: 'Kidney Function Test', type: 'Laboratory', date: day(-14), lab: 'AIH Central Lab', summary: 'Kidney markers are within normal range.', values: [{ name: 'Creatinine', value: '0.8 mg/dL', range: '0.6 – 1.1 mg/dL', flag: 'Normal' }, { name: 'eGFR', value: '98 mL/min', range: '> 90 mL/min', flag: 'Normal' }] },
    { id: 'LAB-303', patientId: 'AIH-P-1001', title: 'Chest X-ray', type: 'Radiology', date: day(-100), lab: 'AIH Radiology', summary: 'No acute abnormality seen.', values: [] },
    { id: 'LAB-304', patientId: 'AIH-P-1002', title: 'Spirometry', type: 'Pulmonary', date: day(-20), lab: 'AIH Pulmonary Unit', summary: 'Mild airflow limitation, improved after bronchodilator.', values: [{ name: 'FEV1', value: '78 % predicted', range: '> 80 %', flag: 'Low' }, { name: 'FEV1/FVC', value: '0.72', range: '> 0.70', flag: 'Normal' }] },
    { id: 'LAB-305', patientId: 'AIH-P-1003', title: 'Complete Blood Count', type: 'Laboratory', date: day(-28), lab: 'AIH Central Lab', summary: 'All values within normal limits.', values: [{ name: 'Hemoglobin', value: '13.1 g/dL', range: '12.0 – 15.5 g/dL', flag: 'Normal' }, { name: 'WBC', value: '6.4 ×10⁹/L', range: '4.0 – 11.0', flag: 'Normal' }] },
    { id: 'LAB-306', patientId: 'AIH-P-1004', title: 'Lipid Profile', type: 'Laboratory', date: day(-45), lab: 'AIH Central Lab', summary: 'LDL cholesterol remains above target.', values: [{ name: 'LDL', value: '148 mg/dL', range: '< 100 mg/dL', flag: 'High' }, { name: 'HDL', value: '41 mg/dL', range: '> 40 mg/dL', flag: 'Normal' }, { name: 'Triglycerides', value: '182 mg/dL', range: '< 150 mg/dL', flag: 'High' }] },
    { id: 'LAB-307', patientId: 'AIH-P-1004', title: 'Resting ECG', type: 'Cardiac', date: day(-3), lab: 'AIH Cardiac Unit', summary: 'Sinus rhythm. No new ischemic changes.', values: [] },
    { id: 'LAB-308', patientId: 'AIH-P-1005', title: 'Allergy Panel', type: 'Laboratory', date: day(-18), lab: 'AIH Central Lab', summary: 'Sensitivity to dust mites detected.', values: [{ name: 'IgE (dust mite)', value: '3.8 kU/L', range: '< 0.35 kU/L', flag: 'High' }] },
    { id: 'LAB-309', patientId: 'AIH-P-1006', title: 'Lumbar Spine X-ray', type: 'Radiology', date: day(-9), lab: 'AIH Radiology', summary: 'Mild degenerative changes. No fracture.', values: [] },
    { id: 'LAB-310', patientId: 'AIH-P-1007', title: 'Thyroid Function (TSH)', type: 'Laboratory', date: day(-30), lab: 'AIH Central Lab', summary: 'TSH is near target on current dose.', values: [{ name: 'TSH', value: '4.6 mIU/L', range: '0.4 – 4.0 mIU/L', flag: 'High' }, { name: 'Free T4', value: '1.1 ng/dL', range: '0.8 – 1.8 ng/dL', flag: 'Normal' }] },
  ],
  prescriptions: [
    { id: 'RX-501', patientId: 'AIH-P-1001', doctorId: 'D-201', date: day(-60), items: [{ name: 'Amlodipine', dose: '5 mg', freq: 'Once daily', duration: '90 days' }], notes: 'Check blood pressure weekly.' },
    { id: 'RX-502', patientId: 'AIH-P-1001', doctorId: 'D-201', date: day(-14), items: [{ name: 'Metformin', dose: '500 mg', freq: 'Twice daily with meals', duration: '90 days' }], notes: 'Reduce refined sugar intake.' },
    { id: 'RX-503', patientId: 'AIH-P-1002', doctorId: 'D-202', date: day(-20), items: [{ name: 'Budesonide inhaler', dose: '200 mcg', freq: 'Twice daily', duration: '60 days' }, { name: 'Salbutamol inhaler', dose: '100 mcg', freq: 'As needed', duration: '60 days' }], notes: 'Rinse mouth after use.' },
    { id: 'RX-504', patientId: 'AIH-P-1003', doctorId: 'D-201', date: day(-30), items: [{ name: 'Sumatriptan', dose: '50 mg', freq: 'At onset, max 2 per day', duration: '30 days' }], notes: 'Keep a headache diary.' },
    { id: 'RX-505', patientId: 'AIH-P-1004', doctorId: 'D-203', date: day(-45), items: [{ name: 'Atorvastatin', dose: '40 mg', freq: 'Once nightly', duration: '90 days' }], notes: 'Repeat lipid profile in 3 months.' },
    { id: 'RX-506', patientId: 'AIH-P-1005', doctorId: 'D-202', date: day(-20), items: [{ name: 'Cetirizine syrup', dose: '5 mg', freq: 'Once daily', duration: '14 days' }], notes: 'Avoid dusty areas.' },
    { id: 'RX-507', patientId: 'AIH-P-1007', doctorId: 'D-201', date: day(-30), items: [{ name: 'Levothyroxine', dose: '75 mcg', freq: 'Once daily, empty stomach', duration: '90 days' }], notes: 'Repeat TSH in 6 weeks.' },
  ],
  activity: [
    { id: 'A-1', time: new Date(Date.now() - 12 * 60000).toISOString(), text: 'Queue #02 started for Ayesha Malik', type: 'queue', actor: 'Dr. Ahmed Siddiqui' },
    { id: 'A-2', time: new Date(Date.now() - 38 * 60000).toISOString(), text: 'Lab report LAB-310 added to Zara Bukhari', type: 'record', actor: 'Dr. Ahmed Siddiqui' },
    { id: 'A-3', time: new Date(Date.now() - 95 * 60000).toISOString(), text: 'Appointment APT-004 booked by Ali Raza', type: 'appointment', actor: 'Ali Raza' },
  ],
});

export const SPECIALTY_ICONS = {};
export const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00'];
