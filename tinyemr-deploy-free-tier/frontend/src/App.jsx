import React, { useMemo, useState, useEffect } from "react";
import { api, setToken } from "./api";

const langs = {
  en: { title:"TinyEMR Prototype", language:"Language", patientList:"Patients", addPatient:"Add Patient",
        registration:"Registration", triage:"Triage", providerNote:"Provider Note", riskPrompts:"Risk Prompts", records:"Records",
        name:"Name", dob:"Date of Birth", mrn:"MRN", phone:"Phone", save:"Save", symptoms:"Symptoms", vitals:"Vitals",
        heartRate:"Heart Rate", respRate:"Resp Rate", temp:"Temp (°F)", spo2:"SpO₂ (%)", bp:"Blood Pressure",
        chiefComplaint:"Chief Complaint", assessment:"Assessment", plan:"Plan / Orders", dxCodes:"Diagnosis Codes",
        triggerPHQ9:"Trigger PHQ-9 if PHQ-2 positive", riskTips:"Risk Adjustment Prompts", storageTip:"Data saved to server when you click Save.",
        newPatient:"New Patient", noPatient:"No patient selected.", selectToBegin:"Select a patient or create a new one to begin.",
        email:"Email", password:"Password", signIn:"Sign In", signOut:"Sign Out", wrongCreds:"Wrong email or password" },
  es: { title:"TinyEMR Prototipo", language:"Idioma", patientList:"Pacientes", addPatient:"Agregar Paciente",
        registration:"Registro", triage:"Triaje", providerNote:"Nota Clínica", riskPrompts:"Mensajes de Riesgo", records:"Registros",
        name:"Nombre", dob:"Fecha de Nacimiento", mrn:"Expediente", phone:"Teléfono", save:"Guardar", symptoms:"Síntomas", vitals:"Signos Vitales",
        heartRate:"FC", respRate:"FR", temp:"Temp (°F)", spo2:"SpO₂ (%)", bp:"Presión Arterial",
        chiefComplaint:"Motivo de Consulta", assessment:"Impresión Clínica", plan:"Plan / Órdenes", dxCodes:"Códigos de Diagnóstico",
        triggerPHQ9:"Activar PHQ-9 si PHQ-2 positivo", riskTips:"Sugerencias de Ajuste de Riesgo", storageTip:"Los datos se guardan en el servidor al presionar Guardar.",
        newPatient:"Nuevo Paciente", noPatient:"Sin paciente seleccionado.", selectToBegin:"Seleccione un paciente o cree uno nuevo para comenzar.",
        email:"Correo", password:"Contraseña", signIn:"Ingresar", signOut:"Salir", wrongCreds:"Usuario o contraseña inválidos" }
};

function Login({ lang, onLoggedIn }){
  const t = langs[lang];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  async function submit(e){
    e.preventDefault();
    try{
      const res = await api.login(email, password);
      setToken(res.access_token);
      onLoggedIn(res.user);
    }catch(e){ setErr(t.wrongCreds); }
  }
  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={submit} className="w-full max-w-sm bg-white p-6 rounded-2xl border shadow-sm space-y-3">
        <div className="text-xl font-semibold text-center">{t.title}</div>
        {err && <div className="p-2 text-sm border rounded-2xl">{err}</div>}
        <label className="block">
          <div className="text-sm mb-1 opacity-80">{t.email}</div>
          <input type="email" className="w-full border rounded-2xl px-3 py-2" value={email} onChange={e=>setEmail(e.target.value)} />
        </label>
        <label className="block">
          <div className="text-sm mb-1 opacity-80">{t.password}</div>
          <input type="password" className="w-full border rounded-2xl px-3 py-2" value={password} onChange={e=>setPassword(e.target.value)} />
        </label>
        <button className="w-full rounded-2xl px-4 py-2 bg-black text-white">{t.signIn}</button>
      </form>
    </div>
  );
}

const SYMPTOMS = [
  { id: "resp_cough", cat: "Respiratory", icon: "💨", labels: { en: "Cough", es: "Tos" },
    qualifiers: [
      { key: "duration", type: "select", options: ["<24h","1-3d","4-7d",">1w"] },
      { key: "wet", type: "boolean", labels: { en: "Wet/productive", es: "Húmeda" } },
      { key: "nocturnal", type: "boolean", labels: { en: "Worse at night", es: "Peor en la noche" } },
      { key: "wheeze", type: "boolean", labels: { en: "With wheeze", es: "Con sibilancias" } }
    ],
    redFlags: [
      { key: "stridor", labels: { en: "Stridor", es: "Estridor" } },
      { key: "retractions", labels: { en: "Retractions", es: "Tirajes" } },
      { key: "cyanosis", labels: { en: "Bluish lips/skin", es: "Cianosis" } }
    ],
    suggestions: { dx: ["J06.0","J21.8","J45.___"], vitals: ["hr","rr","spo2","temp"], noteHints: ["Duration","Character","Triggers","Relieving factors"] }
  },
  { id: "gen_fever", cat: "General", icon: "🌡️", labels: { en: "Fever", es: "Fiebre" },
    qualifiers: [
      { key: "maxTemp", type: "number", min: 95, max: 107, step: 0.1, labels: { en: "Max temp (°F)", es: "Temp máx (°F)" } },
      { key: "duration", type: "select", options: ["<24h","1-3d","4-7d",">1w"] },
      { key: "antipyretic", type: "boolean", labels: { en: "Took fever reducer", es: "Tomó antipirético" } }
    ],
    redFlags: [{ key: "lethargy", labels: { en: "Very sleepy / hard to wake", es: "Somnolencia severa" } }],
    suggestions: { dx: ["R50.9"], vitals: ["temp","hr","rr"], noteHints: ["Max temp","Pattern","Med response"] }
  }
];

function buildChiefComplaintFromSelection(selection, lang) {
  if (!selection?.items?.length) return "";
  const phrases = selection.items.map(it => {
    const sym = SYMPTOMS.find(s => s.id === it.id);
    if (!sym) return "";
    const name = sym.labels[lang] || sym.labels.en;
    const q = it.q || {};
    const details = Object.entries(q).filter(([,v]) => v!==undefined && v!=="" && v!==false)
      .map(([k,v]) => `${k}:${v}`).join(", ");
    return details? `${name} (${details})` : name;
  }).filter(Boolean);
  return phrases.join("; ");
}

export default function App(){
  const [lang, setLang] = useState("en");
  const t = langs[lang];
  const [user, setUser] = useState(null);
  const [patients, setPatients] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const selected = patients.find(p=>p.id===selectedId);
  const [activeTab, setActiveTab] = useState(t.registration);
  const [dxCodes, setDxCodes] = useState("");
  const [phqTrigger, setPhqTrigger] = useState(false);
  const [triageLocal, setTriageLocal] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(()=>{
    const existing = localStorage.getItem('tinyemr_token');
    if (existing) setToken(existing);
  },[]);

  useEffect(()=>{
    setActiveTab((prev)=>{
      const en = langs.en, es = langs.es;
      if (prev===en.registration || prev===es.registration) return t.registration;
      if (prev===en.triage || prev===es.triage) return t.triage;
      if (prev===en.providerNote || prev===es.providerNote) return t.providerNote;
      if (prev===en.riskPrompts || prev===es.riskPrompts) return t.riskPrompts;
      if (prev===en.records || prev===es.records) return t.records;
      return t.registration;
    });
  },[lang]);

  async function loadPatients(){
    try{
      setLoading(true);
      const list = await api.listPatients();
      setPatients(list);
      setSelectedId(list[0]?.id ?? null);
    }catch(e){ setError(String(e)); } finally { setLoading(false); }
  }

  function signOut(){
    setToken(null);
    setUser(null);
    setPatients([]);
    setSelectedId(null);
  }

  if (!user && !localStorage.getItem('tinyemr_token')){
    return <Login lang={lang} onLoggedIn={(u)=>{ setUser(u); loadPatients(); }} />;
  }

  if (user && patients.length===0 && !loading){
    loadPatients();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white text-gray-900">
      <TitleBar t={t} lang={lang} setLang={setLang} onSignOut={signOut} />
      <div className="mx-auto max-w-7xl px-4 md:px-6 py-6">
        {error && <div className="mb-4 p-3 border rounded-2xl text-sm">API error: {error}</div>}
        <div className="flex flex-col md:flex-row gap-6">
          <Sidebar t={t} patients={patients} onSelect={setSelectedId} onAdd={async()=>{
            const created = await api.createPatient({ name:"", dob:"", mrn:"", phone:"" });
            setPatients(p=>[created, ...p]); setSelectedId(created.id);
          }} selectedId={selectedId} />
          <main className="flex-1">
            <ModuleTabs tabs={[t.registration, t.triage, t.providerNote, t.riskPrompts, t.records]}
              active={activeTab} onChange={setActiveTab} />
            {!selected ? (
              <div className="p-6 rounded-2xl border text-sm opacity-80">
                <div className="font-medium mb-1">{t.noPatient}</div>
                <div>{t.selectToBegin}</div>
              </div>
            ) : (
              <section className="space-y-4">
                {activeTab === t.registration && (
                  <Card><Registration t={t} patient={selected} onUpdate={async (form)=>{
                    const updated = await api.updatePatient(selected.id, form);
                    setPatients(ps=>ps.map(p=>p.id===updated.id? updated:p));
                  }} /></Card>
                )}
                {activeTab === t.triage && (
                  <Card><Triage t={t} lang={lang} triage={triageLocal[selected.id] || { items: [] }}
                        onUpdate={(tri)=>setTriageLocal(prev=>({ ...prev, [selected.id]: tri }))} /></Card>
                )}
                {activeTab === t.providerNote && (
                  <div className="grid md:grid-cols-3 gap-4">
                    <Card className="md:col-span-2">
                      <ProviderNote t={t} note={{}} onSave={async (noteForm)=>{
                        const tri = triageLocal[selected.id] || {};
                        const entry = {
                          patient_id: selected.id,
                          chief_complaint: tri.chief_complaint || (tri.chiefComplaint || ""),
                          vitals_json: tri.vitals || null,
                          assessment: noteForm.assessment || null,
                          plan: noteForm.plan || null,
                          dx_codes: noteForm.dxCodes || null,
                          phq_trigger: !!noteForm.phqTrigger
                        };
                        if(!entry.chief_complaint){
                          entry.chief_complaint = buildChiefComplaintFromSelection(tri.symSel, lang);
                        }
                        await api.createVisit(entry);
                        setActiveTab(langs[lang].records);
                      }} onDxChange={(codes)=>setDxCodes(codes)} />
                    </Card>
                    <Card><RiskPrompts t={t} dxCodes={dxCodes} phqTrigger={phqTrigger} /></Card>
                  </div>
                )}
                {activeTab === t.riskPrompts && (<Card><RiskPrompts t={t} dxCodes={dxCodes} phqTrigger={phqTrigger} /></Card>)}
                {activeTab === t.records && (<Card><Records patientId={selected.id} /></Card>)}
              </section>
            )}
          </main>
        </div>
        <p className="mt-4 text-xs opacity-70">{t.storageTip}</p>
      </div>
    </div>
  );
}

function TitleBar({ t, lang, setLang, onSignOut }){
  return (
    <div className="w-full flex items-center justify-between p-4 bg-white sticky top-0 z-20 shadow-sm">
      <div className="text-xl font-semibold">{t.title}</div>
      <div className="flex items-center gap-2">
        <label className="text-sm opacity-80">{t.language}</label>
        <select className="border rounded-xl px-3 py-2" value={lang} onChange={(e)=>setLang(e.target.value)}>
          <option value="en">EN</option>
          <option value="es">ES</option>
        </select>
        <button onClick={onSignOut} className="ml-2 rounded-2xl px-3 py-1.5 border">{t.signOut}</button>
      </div>
    </div>
  );
}

function Sidebar({ t, patients, onSelect, onAdd, selectedId }){
  return (
    <aside className="w-full md:w-72 shrink-0 p-4 bg-gray-50 border-r min-h-[60vh]">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold">{t.patientList}</h2>
        <button onClick={onAdd} className="rounded-2xl px-3 py-1.5 bg-black text-white text-sm">+ {t.addPatient}</button>
      </div>
      <div className="space-y-2">
        {patients.map((p) => (
          <button key={p.id} onClick={() => onSelect(p.id)}
            className={`w-full text-left p-3 rounded-2xl border hover:bg-white transition ${selectedId === p.id ? "border-black" : "border-gray-200"}`}>
            <div className="font-medium">{p.name || t.newPatient}</div>
            <div className="text-xs opacity-70">{p.dob || "—"} · {p.mrn || "—"}</div>
          </button>
        ))}
      </div>
    </aside>
  );
}

function LabeledInput({ label, value, onChange, type="text", placeholder }){
  return (
    <label className="block">
      <div className="text-sm mb-1 opacity-80">{label}</div>
      <input type={type} value={value ?? ""} placeholder={placeholder}
        onChange={(e)=>onChange(e.target.value)} className="w-full rounded-2xl border px-3 py-2" />
    </label>
  );
}

function LabeledTextArea({ label, value, onChange, rows=4 }){
  return (
    <label className="block">
      <div className="text-sm mb-1 opacity-80">{label}</div>
      <textarea value={value ?? ""} rows={rows} onChange={(e)=>onChange(e.target.value)}
        className="w-full rounded-2xl border px-3 py-2" />
    </label>
  );
}

function PrimaryButton({ children, onClick }){
  return <button onClick={onClick} className="rounded-2xl px-4 py-2 bg-black text-white">{children}</button>;
}

function ModuleTabs({ tabs, active, onChange }){
  return (
    <div className="flex flex-wrap gap-2 border-b pb-2 mb-3">
      {tabs.map((t) => (
        <button key={t} onClick={() => onChange(t)}
          className={`rounded-2xl px-3 py-1.5 text-sm border ${active === t ? "bg-black text-white border-black" : "bg-white border-gray-200"}`}>
          {t}
        </button>
      ))}
    </div>
  );
}

// Registration
function Registration({ t, patient, onUpdate }){
  const [form, setForm] = useState({
    name: patient?.name || "",
    dob: patient?.dob || "",
    mrn: patient?.mrn || "",
    phone: patient?.phone || "",
  });
  useEffect(()=>{
    setForm({ name: patient?.name || "", dob: patient?.dob || "", mrn: patient?.mrn || "", phone: patient?.phone || "" });
  },[patient]);
  async function save(){ await onUpdate(form); }
  return (
    <div className="space-y-3">
      <LabeledInput label={t.name} value={form.name} onChange={(v)=>setForm(f=>({...f,name:v}))} />
      <LabeledInput label={t.dob} type="date" value={form.dob} onChange={(v)=>setForm(f=>({...f,dob:v}))} />
      <LabeledInput label={t.mrn} value={form.mrn} onChange={(v)=>setForm(f=>({...f,mrn:v}))} />
      <LabeledInput label={t.phone} value={form.phone} onChange={(v)=>setForm(f=>({...f,phone:v}))} />
      <PrimaryButton onClick={save}>{t.save}</PrimaryButton>
    </div>
  );
}

// Symptoms picker (short list for demo)
function SymptomsPicker({ t, lang, value, onChange }){
  const [activeCat, setActiveCat] = useState("Respiratory");
  const cats = Array.from(new Set(SYMPTOMS.map(s => s.cat)));
  const selectedIds = new Set((value?.items || []).map(i => i.id));
  function toggleSymptom(sym){
    const items = value?.items ? [...value.items] : [];
    const idx = items.findIndex(i => i.id === sym.id);
    if (idx >= 0) items.splice(idx,1); else items.push({ id: sym.id, q: {} });
    onChange({ ...value, items });
  }
  function setQualifier(symId, key, val){
    const items = value?.items ? [...value.items] : [];
    const idx = items.findIndex(i => i.id === symId);
    if (idx < 0) return;
    items[idx] = { ...items[idx], q: { ...(items[idx].q||{}), [key]: val } };
    onChange({ ...value, items });
  }
  const visible = SYMPTOMS.filter(s => s.cat === activeCat);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {cats.map(c => (
          <button key={c} onClick={()=>setActiveCat(c)}
            className={`px-3 py-1.5 rounded-2xl border text-sm ${c===activeCat? 'bg-black text-white border-black':'bg-white border-gray-200'}`}>{c}</button>
        ))}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {visible.map(sym => {
          const sel = selectedIds.has(sym.id);
          const label = sym.labels[lang] || sym.labels.en;
          const item = (value?.items||[]).find(i=>i.id===sym.id);
          return (
            <div key={sym.id} className={`rounded-2xl border p-3 ${sel? 'border-black':'border-gray-200'}`}>
              <button onClick={()=>toggleSymptom(sym)} className="w-full text-left">
                <div className="text-lg">{sym.icon} <span className="font-medium">{label}</span></div>
              </button>
              {sel && (
                <div className="mt-2 space-y-2">
                  {sym.qualifiers.map(q => (
                    <QualifierInput key={q.key} q={q} lang={lang} value={item?.q?.[q.key]}
                      onChange={(val)=>setQualifier(sym.id, q.key, val)} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
function QualifierInput({ q, lang, value, onChange }){
  const label = (q.labels && (q.labels[lang]||q.labels.en)) || (q.key.charAt(0).toUpperCase()+q.key.slice(1));
  if (q.type === 'boolean') return (<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!value} onChange={(e)=>onChange(e.target.checked)} /> {label}</label>);
  if (q.type === 'select') return (<label className="block text-sm"><div className="mb-1 opacity-80">{label}</div><select className="w-full border rounded-2xl px-3 py-2" value={value||''} onChange={(e)=>onChange(e.target.value)}>{['',...q.options].map(o=> <option key={o} value={o}>{o}</option>)}</select></label>);
  if (q.type === 'number') return (<label className="block text-sm"><div className="mb-1 opacity-80">{label}</div><input type="number" className="w-full border rounded-2xl px-3 py-2" value={value||''} onChange={(e)=>onChange(e.target.value)} /></label>);
  return null;
}

// Triage
function Triage({ t, lang, triage, onUpdate }){
  const [symSel, setSymSel] = useState(triage?.symSel || { items: [] });
  const [form, setForm] = useState(()=>({
    chiefComplaint: triage?.chiefComplaint || "",
    vitals: { hr: triage?.vitals?.hr || "", rr: triage?.vitals?.rr || "", temp: triage?.vitals?.temp || "",
              spo2: triage?.vitals?.spo2 || "", bp: triage?.vitals?.bp || "" }
  }));
  useEffect(()=>{
    setForm({
      chiefComplaint: triage?.chiefComplaint || "",
      vitals: { hr: triage?.vitals?.hr || "", rr: triage?.vitals?.rr || "", temp: triage?.vitals?.temp || "",
                spo2: triage?.vitals?.spo2 || "", bp: triage?.vitals?.bp || "" }
    });
    setSymSel(triage?.symSel || { items: [] });
  },[triage]);
  function setVital(key,value){ setForm(f=>({ ...f, vitals: { ...f.vitals, [key]: value }})); }
  function save(){
    const cc = form.chiefComplaint || buildChiefComplaintFromSelection(symSel, lang);
    onUpdate({ symSel, chiefComplaint: cc, vitals: form.vitals });
  }
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="text-sm font-semibold">{t.symptoms}</div>
        <SymptomsPicker t={t} lang={lang} value={symSel} onChange={setSymSel} />
      </div>
      <LabeledInput label={t.chiefComplaint} value={form.chiefComplaint} onChange={(v)=>setForm(f=>({...f,chiefComplaint:v}))} />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <LabeledInput label={t.heartRate} value={form.vitals.hr} onChange={(v)=>setVital("hr", v)} />
        <LabeledInput label={t.respRate} value={form.vitals.rr} onChange={(v)=>setVital("rr", v)} />
        <LabeledInput label={t.temp} value={form.vitals.temp} onChange={(v)=>setVital("temp", v)} />
        <LabeledInput label={t.spo2} value={form.vitals.spo2} onChange={(v)=>setVital("spo2", v)} />
        <LabeledInput label={t.bp} value={form.vitals.bp} onChange={(v)=>setVital("bp", v)} />
      </div>
      <PrimaryButton onClick={save}>{t.save}</PrimaryButton>
    </div>
  );
}

// Provider Note
function ProviderNote({ t, note, onSave, onDxChange }){
  const [form, setForm] = useState(()=>({
    assessment: note?.assessment || "",
    plan: note?.plan || "",
    dxCodes: note?.dxCodes || "",
    phqTrigger: note?.phqTrigger || false,
  }));
  useEffect(()=>{ setForm({ assessment: note?.assessment || "", plan: note?.plan || "", dxCodes: note?.dxCodes || "", phqTrigger: note?.phqTrigger || false }); },[note]);
  useEffect(()=>{ onDxChange?.(form.dxCodes); },[form.dxCodes]);
  return (
    <div className="space-y-3">
      <LabeledTextArea label={t.assessment} value={form.assessment} onChange={(v)=>setForm(f=>({...f,assessment:v}))} />
      <LabeledTextArea label={t.plan} value={form.plan} onChange={(v)=>setForm(f=>({...f,plan:v}))} />
      <LabeledInput label={t.dxCodes} placeholder="e.g., J06.0, J03.90" value={form.dxCodes} onChange={(v)=>setForm(f=>({...f,dxCodes:v}))} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.phqTrigger} onChange={(e)=>setForm(f=>({...f,phqTrigger:e.target.checked}))} /> {t.triggerPHQ9}
      </label>
      <PrimaryButton onClick={()=>onSave(form)}>{t.save}</PrimaryButton>
    </div>
  );
}

// Risk prompts
function RiskPrompts({ t, dxCodes, phqTrigger }){
  const prompts = useMemo(()=>buildRiskPrompts(dxCodes, phqTrigger),[dxCodes, phqTrigger]);
  return (
    <div className="space-y-2">
      <h3 className="font-semibold">{t.riskTips}</h3>
      {prompts.length===0? <p className="text-sm opacity-70">—</p> :
        <ul className="list-disc pl-5 space-y-1">{prompts.map((p,i)=><li key={i} className="text-sm">{p}</li>)}</ul>}
    </div>
  );
}
function buildRiskPrompts(dxCodesRaw, phqTrigger){
  const dx = (dxCodesRaw || "").toUpperCase();
  const tips = [];
  if (/(J06\.0|J03\.90|J21\.|R06\.2|R50\.9|N39\.0|H10\.|L01\.00|K52\.9)/.test(dx)) tips.push("Confirm acute vs. chronic; document severity.");
  if (/J45\./.test(dx)) tips.push("Asthma: document severity (mild/mod/severe), control, exacerbations, controller meds.");
  if (/R06\.03/.test(dx)) tips.push("Respiratory distress: capture cause, oxygen need, escalation steps.");
  if (/L83/.test(dx)) tips.push("Acanthosis nigricans: assess obesity risk, A1c if indicated.");
  if (/(F90\.|F84\.|F80\.|R62\.50)/.test(dx)) tips.push("Behavioral/developmental: include school/therapy supports; severity and impact.");
  if (phqTrigger) tips.push("PHQ-9 after positive PHQ-2; include score and follow-up plan.");
  return tips;
}

// Records
function Records({ patientId }){
  const [visits, setVisits] = useState(null);
  const [err, setErr] = useState("");
  useEffect(()=>{
    (async()=>{ try{ setVisits(await api.listVisitsByPatient(patientId)); }catch(e){ setErr(String(e)); } })();
  },[patientId]);
  if (err) return <div className="text-sm text-red-600">{err}</div>;
  if (!visits) return <div className="text-sm opacity-70">Loading…</div>;
  return (
    <div className="space-y-3">
      <h3 className="font-semibold">Visit History</h3>
      {visits.length? (
        <div className="space-y-2">
          {visits.map((n) => (
            <div key={n.id} className="rounded-2xl border p-3">
              <div className="text-xs opacity-60">{new Date(n.created_at).toLocaleString()}</div>
              <div className="grid md:grid-cols-2 gap-3 mt-2">
                <div><div className="font-medium text-sm">Assessment</div><div className="text-sm whitespace-pre-wrap">{n.assessment || "—"}</div></div>
                <div><div className="font-medium text-sm">Plan</div><div className="text-sm whitespace-pre-wrap">{n.plan || "—"}</div></div>
              </div>
              <div className="text-xs mt-2">CC: {n.chief_complaint || "—"}</div>
              <div className="text-xs">DX: {n.dx_codes || "—"}</div>
            </div>
          ))}
        </div>
      ) : <p className="text-sm opacity-70">No records yet.</p>}
    </div>
  );
}
