import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowLeft, ArrowRight, CalendarDays, Check, ChevronDown, Clock3, HeartPulse, Languages, MapPin, Mic, MicOff, Phone, RotateCcw, ShieldCheck, Sparkles, Volume2, WifiOff } from 'lucide-react';
import { clinics, type Clinic } from './data/clinics';
import { copy, normalizeIntent, type Language } from './lib/i18n';
import { listen, speak } from './lib/speech';

type Stage = 'welcome' | 'need' | 'area' | 'date' | 'clinic' | 'time' | 'confirm' | 'done';
type Message = { id: number; role: 'assistant' | 'user'; text: string };
const stageLabels: Record<Stage, string> = { welcome:'Welcome', need:'Your need', area:'Location', date:'Date', clinic:'Choose clinic', time:'Choose time', confirm:'Confirm', done:'Complete' };

function App() {
  const [language, setLanguage] = useState<Language>('ta-IN');
  const [stage, setStage] = useState<Stage>('welcome');
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const [selectedClinic, setSelectedClinic] = useState<Clinic>(clinics[0]);
  const [selectedSlot, setSelectedSlot] = useState(clinics[0].nextSlot);
  const [specialty, setSpecialty] = useState('General Physician');
  const [area, setArea] = useState('Tambaram, Chennai');
  const [appointmentDate, setAppointmentDate] = useState('Tomorrow');
  const [reference, setReference] = useState('');
  const [showTextFallback, setShowTextFallback] = useState(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const t = copy[language];
  const progress = useMemo(() => Math.round((['welcome','need','area','date','clinic','time','confirm','done'].indexOf(stage) / 7) * 100), [stage]);

  useEffect(() => {
    if (stage === 'welcome' && messages.length === 0) {
      addAssistant(`${t.greeting} ${t.ask}`);
    }
    return () => { recognitionRef.current?.stop(); window.speechSynthesis?.cancel(); };
    // Initial greeting intentionally runs once; language changes are handled by the selector.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function addAssistant(text: string, shouldSpeak = true) {
    setMessages((current) => [...current, { id: Date.now() + Math.random(), role:'assistant', text }]);
    if (shouldSpeak) speak(text, language);
  }

  function addUser(text: string) {
    setMessages((current) => [...current, { id: Date.now() + Math.random(), role:'user', text }]);
  }

  function startConversation() {
    setStage('need');
    addAssistant(t.ask);
  }

  function beginListening() {
    setSpeechError('');
    setIsListening(true);
    setShowTextFallback(false);
    const recognition = listen(language, (result) => {
      setIsListening(false);
      recognitionRef.current = null;
      if (result.confidence < 0.35 || result.transcript.trim().length < 2) {
        setSpeechError(t.retry);
        addAssistant(t.retry);
        return;
      }
      handleInput(result.transcript);
    }, (reason) => {
      setIsListening(false);
      recognitionRef.current = null;
      if (reason === 'not-allowed') setSpeechError('Microphone permission is blocked. Allow microphone access or type below.');
      else if (reason === 'no-speech' || reason === 'audio-capture') setSpeechError(t.noisy);
      else setSpeechError('Voice input is unavailable in this browser. You can type instead.');
      setShowTextFallback(true);
    });
    recognitionRef.current = recognition;
  }

  function handleInput(raw: string) {
    const value = raw.trim();
    if (!value) return;
    addUser(value);
    setDraft('');
    const intent = normalizeIntent(value);
    if (stage === 'welcome' || stage === 'need') {
      setSpecialty(intent.specialty);
      setArea(intent.area);
      setAppointmentDate(intent.date);
      setStage('area');
      addAssistant(language === 'ta-IN' ? 'சரி. எந்தப் பகுதியில் தேட வேண்டும்? உதாரணமாக, தாம்பரம்.' : 'Sure. Which area should I search near? For example, Tambaram.');
      return;
    }
    if (stage === 'area') {
      setArea(value);
      setStage('date');
      addAssistant(t.askDate);
      return;
    }
    if (stage === 'date') {
      setAppointmentDate(value);
      setStage('clinic');
      addAssistant(language === 'ta-IN' ? 'உங்களுக்கு அருகிலுள்ள மூன்று மருத்துவமனைகளைக் கண்டறிந்துள்ளேன். ஒன்றைத் தேர்ந்தெடுக்கவும்.' : 'I found three nearby clinics. Please choose one on the screen.');
      return;
    }
    if (stage === 'time') {
      const match = selectedClinic.slots.find((slot) => value.toLowerCase().includes(slot.toLowerCase().replace(' ', '')) || value.toLowerCase().includes(slot.toLowerCase()));
      if (match) setSelectedSlot(match);
      setStage('confirm');
      addAssistant(t.confirm);
      return;
    }
    if (stage === 'confirm') {
      if (/yes|confirm|ஆமாம்|சரி|ஆம்/i.test(value)) confirmBooking();
      else { setStage('time'); addAssistant('No problem. Choose another available time.'); }
    }
  }

  function selectClinic(clinic: Clinic) {
    setSelectedClinic(clinic);
    setSelectedSlot(clinic.nextSlot);
    setStage('time');
    addAssistant(`${clinic.name} is ${clinic.distance} away. ${t.askTime}`);
  }

  function selectTime(slot: string) {
    setSelectedSlot(slot);
    setStage('confirm');
    addAssistant(`${selectedClinic.name}. ${appointmentDate}, ${slot}. ${t.confirm}`);
  }

  function confirmBooking() {
    const id = `SV-${Math.floor(100000 + Math.random() * 900000)}`;
    setReference(id);
    setStage('done');
    addAssistant(`${t.booked} ${id}. ${selectedClinic.name}, ${appointmentDate}, ${selectedSlot}. This is a simulated demo booking.`, true);
  }

  function reset() {
    window.speechSynthesis?.cancel();
    recognitionRef.current?.stop();
    setMessages([]); setStage('welcome'); setReference(''); setSpeechError('');
    setSpecialty('General Physician'); setArea('Tambaram, Chennai'); setAppointmentDate('Tomorrow');
    setSelectedClinic(clinics[0]); setSelectedSlot(clinics[0].nextSlot);
    addAssistant(`${t.greeting} ${t.ask}`);
  }

  function changeLanguage(next: Language) {
    setLanguage(next);
    const nextCopy = copy[next];
    addAssistant(nextCopy.greeting, true);
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest text-white"><HeartPulse size={23}/></div>
          <div><div className="text-lg font-extrabold tracking-tight">SwasthyaVoice</div><div className="text-xs font-medium text-muted">Healthcare, heard.</div></div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 rounded-full border border-emerald-100 bg-white px-3 py-2 text-xs font-semibold text-forest sm:flex"><ShieldCheck size={14}/> Privacy-first demo</div>
          <label className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-semibold">
            <Languages size={16}/><select aria-label="Choose language" value={language} onChange={(event) => changeLanguage(event.target.value as Language)} className="bg-transparent outline-none"><option value="ta-IN">தமிழ்</option><option value="en-IN">English</option></select><ChevronDown size={13}/>
          </label>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-7 px-5 pb-12 pt-3 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
        <section className="flex flex-col justify-between rounded-[2rem] bg-forest p-7 text-white shadow-soft sm:p-10">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-emerald-50"><Sparkles size={14}/> YOUR HEALTHCARE COMPANION</div>
            <h1 className="max-w-xl text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl">Healthcare access should sound like <span className="text-emerald-200">home.</span></h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-emerald-50/80">Find a nearby clinic and book an appointment through a simple conversation in your language. No complicated forms.</p>
          </div>
          <div className="mt-12 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white/10 p-4"><Languages className="mb-3 text-emerald-200" size={20}/><div className="text-sm font-bold">Your language</div><div className="mt-1 text-xs text-emerald-50/70">Tamil & English</div></div>
            <div className="rounded-2xl bg-white/10 p-4"><Mic className="mb-3 text-emerald-200" size={20}/><div className="text-sm font-bold">Voice first</div><div className="mt-1 text-xs text-emerald-50/70">Speak naturally</div></div>
            <div className="rounded-2xl bg-white/10 p-4"><ShieldCheck className="mb-3 text-emerald-200" size={20}/><div className="text-sm font-bold">In control</div><div className="mt-1 text-xs text-emerald-50/70">Confirm each step</div></div>
          </div>
          <div className="mt-10 flex items-center gap-3 border-t border-white/15 pt-5 text-xs text-emerald-50/70"><Activity size={15}/> Prototype uses sample clinic data. No real appointments are created.</div>
        </section>

        <section className="rounded-[2rem] border border-stone-200/80 bg-white p-5 shadow-soft sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div><div className="text-xs font-bold uppercase tracking-[.16em] text-forest">VOICE ASSISTANT</div><h2 className="mt-1 text-xl font-extrabold">{stage === 'done' ? 'Appointment summary' : stage === 'welcome' ? 'Let’s get started' : stageLabels[stage]}</h2></div>
            <button onClick={reset} className="rounded-xl border border-stone-200 p-2.5 text-muted transition hover:bg-stone-50" title="Start over"><RotateCcw size={17}/></button>
          </div>
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-stone-100"><div className="h-full rounded-full bg-emerald-600 transition-all" style={{width:`${progress}%`}}/></div>
          <div className="mt-2 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-muted"><span>{stageLabels[stage]}</span><span>{progress}%</span></div>

          <div className="mt-5 h-[235px] space-y-3 overflow-y-auto rounded-2xl bg-[#F7F9F6] p-4" aria-live="polite">
            {messages.map((message) => <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === 'user' ? 'rounded-br-md bg-forest text-white' : 'rounded-bl-md border border-stone-100 bg-white text-ink'}`}><div className="mb-1 text-[9px] font-bold uppercase tracking-wider opacity-60">{message.role === 'user' ? 'You' : 'SwasthyaVoice'}</div>{message.text}</div></div>)}
            {isListening && <div className="flex items-center gap-2 text-sm font-semibold text-forest"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500"/> Listening for your voice…</div>}
          </div>

          {speechError && <div role="alert" className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900"><WifiOff size={15} className="mt-0.5 shrink-0"/>{speechError}</div>}

          {stage === 'welcome' && <div className="mt-5 rounded-2xl border border-emerald-100 bg-mint p-4"><div className="text-sm font-bold text-forest">Try saying</div><p className="mt-1 text-sm text-ink">“Enakku naalaikku doctor appointment venum”</p><p className="mt-1 text-xs text-muted">I need a doctor appointment tomorrow.</p></div>}

          {stage === 'clinic' && <div className="mt-4 space-y-3">{clinics.map((clinic) => <button key={clinic.id} onClick={() => selectClinic(clinic)} className="w-full rounded-2xl border border-stone-200 p-4 text-left transition hover:border-emerald-500 hover:bg-emerald-50/40"><div className="flex items-start justify-between gap-3"><div><div className="font-bold">{clinic.name}</div><div className="mt-1 text-xs text-muted">{clinic.specialty} · {clinic.doctor}</div><div className="mt-2 flex items-center gap-1 text-xs text-muted"><MapPin size={12}/>{clinic.area} · {clinic.distance}</div></div><div className="text-right"><div className="text-sm font-extrabold text-forest">₹{clinic.fee}</div><div className="mt-1 text-xs text-amber-600">★ {clinic.rating}</div></div></div><div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3 text-xs"><span className="text-muted">Next available</span><span className="font-bold text-forest">{clinic.nextSlot} <ArrowRight className="ml-1 inline" size={13}/></span></div></button>)}</div>}

          {stage === 'time' && <div className="mt-5"><div className="mb-3 text-sm font-bold">Available times · {selectedClinic.name}</div><div className="grid grid-cols-3 gap-2">{selectedClinic.slots.map((slot) => <button key={slot} onClick={() => selectTime(slot)} className={`rounded-xl border px-2 py-3 text-sm font-bold ${selectedSlot === slot ? 'border-forest bg-mint text-forest' : 'border-stone-200 hover:border-emerald-500'}`}>{slot}</button>)}</div></div>}

          {stage === 'confirm' && <div className="mt-5 rounded-2xl border border-emerald-100 bg-mint p-4"><div className="mb-3 text-sm font-bold text-forest">Review your appointment</div><Summary clinic={selectedClinic} date={appointmentDate} slot={selectedSlot}/><button onClick={confirmBooking} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#103c2c]"><Check size={17}/> Confirm demo booking</button></div>}

          {stage === 'done' && <div className="mt-5 rounded-2xl border border-emerald-100 bg-mint p-5"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-forest text-white"><Check size={24}/></div><div className="mt-3 text-center text-lg font-extrabold text-forest">Demo booking confirmed</div><div className="mt-1 text-center text-xs text-muted">This is a simulated appointment, not a real clinic booking.</div><div className="mt-4 rounded-xl bg-white p-4 text-center"><div className="text-[10px] font-bold uppercase tracking-widest text-muted">Reference number</div><div className="mt-1 text-2xl font-extrabold tracking-wider text-forest">{reference}</div></div><div className="mt-4"><Summary clinic={selectedClinic} date={appointmentDate} slot={selectedSlot}/></div><button onClick={reset} className="mt-4 w-full rounded-xl border border-forest px-4 py-3 text-sm font-bold text-forest">Book another appointment</button></div>}

          {stage !== 'clinic' && stage !== 'time' && stage !== 'done' && <div className="mt-5 flex flex-col items-center"><button onClick={isListening ? () => { recognitionRef.current?.stop(); setIsListening(false); } : beginListening} className={`group flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg transition ${isListening ? 'animate-pulse bg-rose-500' : 'bg-forest hover:scale-105 hover:bg-[#103c2c]'}`} aria-label={isListening ? 'Stop listening' : 'Start voice input'}>{isListening ? <MicOff size={29}/> : <Mic size={30}/>}</button><div className="mt-3 text-sm font-bold text-forest">{isListening ? t.listening : t.mic}</div><div className="mt-1 text-xs text-muted">{isListening ? 'Speak now. Tap again to stop.' : 'Your microphone is only used when you tap.'}</div></div>}

          {stage !== 'done' && stage !== 'clinic' && stage !== 'time' && stage !== 'confirm' && <div className="mt-5 flex items-center gap-2"><input value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') handleInput(draft); }} placeholder="Or type what you need…" className="min-w-0 flex-1 rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-600"/><button onClick={() => handleInput(draft)} disabled={!draft.trim()} className="rounded-xl bg-forest p-3 text-white disabled:opacity-40" aria-label="Send message"><ArrowRight size={18}/></button></div>}

          {stage === 'confirm' && <div className="mt-3 flex gap-2"><button onClick={() => {setStage('time'); addAssistant('Choose a different time from the available slots.');}} className="flex-1 rounded-xl border border-stone-200 px-3 py-3 text-xs font-bold text-muted"><ArrowLeft className="mr-1 inline" size={13}/> Change time</button><button onClick={() => speak(t.confirm, language)} className="flex-1 rounded-xl border border-stone-200 px-3 py-3 text-xs font-bold text-muted"><Volume2 className="mr-1 inline" size={13}/> Hear again</button></div>}
          <div className="mt-5 flex items-center justify-center gap-2 border-t border-stone-100 pt-4 text-[11px] text-muted"><Phone size={13}/> Need help? Ask a family member or clinic staff.</div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 pb-7 text-xs text-muted sm:flex-row lg:px-8"><span>© 2026 SwasthyaVoice · Prototype for demonstration</span><span>Not for medical advice or emergency care.</span></footer>
    </div>
  );
}

function Summary({ clinic, date, slot }: { clinic: Clinic; date: string; slot: string }) {
  return <div className="space-y-3 text-sm"><div className="flex items-start gap-3"><MapPin size={16} className="mt-0.5 text-forest"/><div><div className="font-bold">{clinic.name}</div><div className="text-xs text-muted">{clinic.area} · {clinic.distance}</div></div></div><div className="flex items-center gap-3"><CalendarDays size={16} className="text-forest"/><span>{date}</span></div><div className="flex items-center gap-3"><Clock3 size={16} className="text-forest"/><span>{slot}</span></div><div className="flex items-center justify-between border-t border-emerald-100 pt-3"><span className="text-muted">Sample consultation fee</span><strong>₹{clinic.fee}</strong></div></div>;
}

export default App;
