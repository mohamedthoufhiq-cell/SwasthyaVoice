
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  HeartPulse,
  Languages,
  MapPin,
  Mic,
  MicOff,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
  WifiOff,
} from 'lucide-react';

import { clinics, type Clinic } from './data/clinics';
import {
  copy,
  normalizeIntent,
  normalizeTime,
  type Language,
} from './lib/i18n';
import { listen, speak } from './lib/speech';

type Stage =
  | 'welcome'
  | 'need'
  | 'area'
  | 'date'
  | 'clinic'
  | 'time'
  | 'confirm'
  | 'done';

type Message = {
  id: number;
  role: 'assistant' | 'user';
  text: string;
};

const stageLabels: Record<Stage, Record<Language, string>> = {
  welcome: { 'en-IN': 'Welcome', 'ta-IN': 'வரவேற்பு' },
  need: { 'en-IN': 'Your need', 'ta-IN': 'உங்கள் தேவை' },
  area: { 'en-IN': 'Location', 'ta-IN': 'இடம்' },
  date: { 'en-IN': 'Date', 'ta-IN': 'தேதி' },
  clinic: { 'en-IN': 'Choose clinic', 'ta-IN': 'மருத்துவமனை தேர்வு' },
  time: { 'en-IN': 'Choose time', 'ta-IN': 'நேரம் தேர்வு' },
  confirm: { 'en-IN': 'Confirm', 'ta-IN': 'உறுதிப்படுத்தல்' },
  done: { 'en-IN': 'Complete', 'ta-IN': 'முடிந்தது' },
};

const ui = {
  'en-IN': {
    greeting: 'Hello! Welcome to SwasthyaVoice.',
    ask: 'How can I help you today?',
    askArea: 'Which area should I search near? For example, Tambaram.',
    askDate: 'Which date would you prefer? You can say today or tomorrow.',
    clinicsFound: 'I found these sample clinics. Please choose one.',
    askTime: 'Which appointment time would you prefer?',
    requestedUnavailable: 'Your requested time is not available at this clinic. Please choose an available time.',
    confirm: 'Please check these details. Shall I confirm this demo appointment?',
    booked: 'Your demo appointment is confirmed. Your reference number is',
    simulated: 'This is a simulated demo booking. No real appointment has been created.',
    retry: 'I could not understand that. Please try speaking again or type your answer.',
    noisy: 'I could not hear you clearly. Check your microphone and try again.',
    permission: 'Microphone permission is blocked. Allow microphone access or type below.',
    unsupported: 'Voice input is unavailable in this browser. You can type instead.',
    listening: 'Listening...',
    mic: 'Tap to speak',
    speakNow: 'Speak now. Tap again to stop.',
    micOnly: 'Your microphone is used only when you tap.',
    startOver: 'Start over',
    trySaying: 'Try saying',
    example: 'I need a doctor appointment tomorrow.',
    orType: 'Or type what you need...',
    confirmButton: 'Confirm demo booking',
    changeTime: 'Change time',
    hearAgain: 'Hear again',
    review: 'Review your appointment',
    done: 'Demo booking confirmed',
    reference: 'Reference number',
    another: 'Book another appointment',
    help: 'Need help? Ask a family member or clinic staff.',
    privacy: 'Privacy-first demo',
    tagline: 'Healthcare, heard.',
    hero: 'Healthcare access should sound like',
    home: 'home.',
    description: 'Find a nearby clinic and book an appointment through a simple conversation in your language. No complicated forms.',
    yourLanguage: 'Your language',
    languages: 'Tamil & English',
    voiceFirst: 'Voice first',
    natural: 'Speak naturally',
    inControl: 'In control',
    confirmEach: 'Confirm each step',
    sampleData: 'Prototype uses sample clinic data. No real appointments are created.',
    assistant: 'VOICE ASSISTANT',
    needLabel: 'Your need',
    location: 'Location',
    nextAvailable: 'Next available',
    availableTimes: 'Available times',
    fee: 'Sample consultation fee',
    clinic: 'Clinic',
    doctor: 'Doctor',
    distance: 'Distance',
    date: 'Date',
    time: 'Time',
    notMedical: 'Not for medical advice or emergency care.',
    footer: 'Prototype for demonstration',
    noSlots: 'No available times were found. Please select another clinic.',
  },
  'ta-IN': {
    greeting: 'வணக்கம்! ஸ்வாஸ்த்யா வாய்ஸுக்கு வரவேற்கிறோம்.',
    ask: 'இன்று நான் உங்களுக்கு எப்படி உதவலாம்?',
    askArea: 'எந்தப் பகுதியில் தேட வேண்டும்? உதாரணமாக, தாம்பரம்.',
    askDate: 'எந்த நாளில் சந்திப்பு வேண்டும்? இன்று அல்லது நாளை என்று சொல்லலாம்.',
    clinicsFound: 'உங்களுக்கு அருகிலுள்ள மாதிரி மருத்துவமனைகளைக் கண்டறிந்துள்ளேன். ஒன்றைத் தேர்ந்தெடுக்கவும்.',
    askTime: 'எந்த நேரத்தில் சந்திப்பு வேண்டும்?',
    requestedUnavailable: 'நீங்கள் கேட்ட நேரம் இந்த மருத்துவமனையில் கிடைக்கவில்லை. கிடைக்கும் நேரத்தைத் தேர்ந்தெடுக்கவும்.',
    confirm: 'இந்த விவரங்களைச் சரிபார்க்கவும். இந்த மாதிரி முன்பதிவை உறுதிப்படுத்தலாமா?',
    booked: 'உங்கள் மாதிரி முன்பதிவு உறுதி செய்யப்பட்டது. உங்கள் குறிப்பு எண்:',
    simulated: 'இது ஒரு மாதிரி முன்பதிவு மட்டுமே. உண்மையான மருத்துவ சந்திப்பு உருவாக்கப்படவில்லை.',
    retry: 'உங்கள் பதிலைப் புரிந்துகொள்ள முடியவில்லை. மீண்டும் பேசவும் அல்லது தட்டச்சு செய்யவும்.',
    noisy: 'உங்கள் குரலைத் தெளிவாகக் கேட்க முடியவில்லை. மைக்ரோஃபோனைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    permission: 'மைக்ரோஃபோன் அனுமதி தடுக்கப்பட்டுள்ளது. அனுமதியை வழங்கவும் அல்லது கீழே தட்டச்சு செய்யவும்.',
    unsupported: 'இந்த உலாவியில் குரல் உள்ளீடு கிடைக்கவில்லை. பதிலைத் தட்டச்சு செய்யலாம்.',
    listening: 'கேட்டுக்கொண்டிருக்கிறேன்...',
    mic: 'பேச அழுத்தவும்',
    speakNow: 'இப்போது பேசவும். நிறுத்த மீண்டும் அழுத்தவும்.',
    micOnly: 'நீங்கள் அழுத்தும்போது மட்டுமே மைக்ரோஃபோன் பயன்படுத்தப்படும்.',
    startOver: 'மீண்டும் தொடங்கவும்',
    trySaying: 'இப்படிச் சொல்லிப் பாருங்கள்',
    example: 'எனக்கு நாளை மருத்துவரைச் சந்திக்க வேண்டும்.',
    orType: 'அல்லது உங்கள் தேவையைத் தட்டச்சு செய்யவும்...',
    confirmButton: 'மாதிரி முன்பதிவை உறுதிப்படுத்தவும்',
    changeTime: 'நேரத்தை மாற்றவும்',
    hearAgain: 'மீண்டும் கேட்கவும்',
    review: 'உங்கள் சந்திப்பு விவரங்கள்',
    done: 'மாதிரி முன்பதிவு உறுதி செய்யப்பட்டது',
    reference: 'குறிப்பு எண்',
    another: 'மற்றொரு சந்திப்பை முன்பதிவு செய்யவும்',
    help: 'உதவி தேவையா? குடும்ப உறுப்பினர் அல்லது மருத்துவமனை ஊழியரிடம் கேட்கவும்.',
    privacy: 'தனியுரிமை முன்னுரிமை',
    tagline: 'குரல் வழி சுகாதார சேவை.',
    hero: 'சுகாதார சேவை உங்கள் மொழியில்',
    home: 'எளிதாக.',
    description: 'உங்கள் மொழியில் உரையாடி அருகிலுள்ள மருத்துவமனையைக் கண்டறிந்து சந்திப்பைத் தேர்ந்தெடுக்கவும்.',
    yourLanguage: 'உங்கள் மொழி',
    languages: 'தமிழ் மற்றும் ஆங்கிலம்',
    voiceFirst: 'குரல் முதன்மை',
    natural: 'இயல்பாகப் பேசுங்கள்',
    inControl: 'உங்கள் கட்டுப்பாட்டில்',
    confirmEach: 'ஒவ்வொரு படியையும் உறுதிப்படுத்தவும்',
    sampleData: 'இந்த முன்மாதிரி மாதிரி மருத்துவமனைத் தரவைப் பயன்படுத்துகிறது. உண்மையான முன்பதிவு செய்யப்படாது.',
    assistant: 'குரல் உதவியாளர்',
    needLabel: 'உங்கள் தேவை',
    location: 'இடம்',
    nextAvailable: 'அடுத்த கிடைக்கும் நேரம்',
    availableTimes: 'கிடைக்கும் நேரங்கள்',
    fee: 'மாதிரி ஆலோசனைக் கட்டணம்',
    clinic: 'மருத்துவமனை',
    doctor: 'மருத்துவர்',
    distance: 'தூரம்',
    date: 'தேதி',
    time: 'நேரம்',
    notMedical: 'மருத்துவ ஆலோசனை அல்லது அவசர சிகிச்சைக்காக அல்ல.',
    footer: 'செயல்விளக்க முன்மாதிரி',
    noSlots: 'கிடைக்கும் நேரங்கள் இல்லை. வேறு மருத்துவமனையைத் தேர்ந்தெடுக்கவும்.',
  },
};

function resolveArea(value: string): string {
  const input = value.toLowerCase();

  if (
    input.includes('tambaram') ||
    input.includes('தாம்பரம்') ||
    input.includes('தம்பரம்')
  ) {
    return 'Tambaram, Chennai';
  }

  if (
    input.includes('chromepet') ||
    input.includes('குரோம்பேட்டை') ||
    input.includes('குரோம்பேட்')
  ) {
    return 'Chromepet, Chennai';
  }

  if (
    input.includes('pallavaram') ||
    input.includes('பல்லாவரம்')
  ) {
    return 'Pallavaram, Chennai';
  }

  return value;
}

function extractTime(value: string, slots: string[]): string | null {
  const match = value.match(
    /(\d{1,2})\s*[:.]\s*(\d{2})\s*(am|pm|a\.m\.|p\.m\.)?/i
  );

  if (!match) return null;

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const suffix = match[3]?.toLowerCase().replace(/\./g, '');

  if (hour < 1 || hour > 12 || minute > 59) return null;

  const matchingSlots = slots.filter((slot) => {
    const slotMatch = slot.match(/(\d{1,2}):(\d{2})\s*(am|pm)/i);
    if (!slotMatch) return false;

    const slotHour = Number(slotMatch[1]);
    const slotMinute = Number(slotMatch[2]);
    const slotSuffix = slotMatch[3].toLowerCase();

    if (slotHour !== hour || slotMinute !== minute) return false;

    return suffix ? slotSuffix === suffix : true;
  });

  return matchingSlots.length === 1 ? matchingSlots[0] : null;
}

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
  const [requestedTime, setRequestedTime] = useState('');
  const [reference, setReference] = useState('');

  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const hasGreetedRef = useRef(false);

  const t = ui[language];
  const translations = copy[language];

  const progress = useMemo(() => {
    const stages: Stage[] = [
      'welcome',
      'need',
      'area',
      'date',
      'clinic',
      'time',
      'confirm',
      'done',
    ];

    return Math.round((stages.indexOf(stage) / 7) * 100);
  }, [stage]);

  function addAssistant(text: string, shouldSpeak = true) {
    setMessages((current) => [
      ...current,
      {
        id: Date.now() + Math.random(),
        role: 'assistant',
        text,
      },
    ]);

    if (shouldSpeak) {
      speak(text, language);
    }
  }

  function addUser(text: string) {
    setMessages((current) => [
      ...current,
      {
        id: Date.now() + Math.random(),
        role: 'user',
        text,
      },
    ]);
  }

  useEffect(() => {
    if (
      stage === 'welcome' &&
      messages.length === 0 &&
      !hasGreetedRef.current
    ) {
      hasGreetedRef.current = true;
      addAssistant(`${t.greeting} ${t.ask}`);
    }

    return () => {
      recognitionRef.current?.stop();
    };
    // Initial greeting only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function beginListening() {
    if (isListening) return;

    setSpeechError('');
    setIsListening(true);

    const recognition = listen(
      language,
      (result) => {
        setIsListening(false);
        recognitionRef.current = null;

        if (
          result.confidence < 0.25 ||
          result.transcript.trim().length < 2
        ) {
          setSpeechError(t.retry);
          return;
        }

        handleInput(result.transcript);
      },
      (reason) => {
        setIsListening(false);
        recognitionRef.current = null;

        if (reason === 'not-allowed') {
          setSpeechError(t.permission);
        } else if (
          reason === 'no-speech' ||
          reason === 'audio-capture'
        ) {
          setSpeechError(t.noisy);
        } else {
          setSpeechError(t.unsupported);
        }
      }
    );

    recognitionRef.current = recognition;
  }

  function handleInput(raw: string) {
    const value = raw.trim();
    if (!value) return;

    addUser(value);
    setDraft('');
    setSpeechError('');

    const intent = normalizeIntent(value);

    if (stage === 'welcome' || stage === 'need') {
      setSpecialty(intent.specialty || 'General Physician');

      const detectedArea = resolveArea(intent.area || '');
      setArea(
        detectedArea || 'Tambaram, Chennai'
      );

      if (intent.date) {
        setAppointmentDate(intent.date);
      }

      if (intent.time) {
        setRequestedTime(intent.time);
      } else {
        const detectedTime = extractTime(
          value,
          clinics.flatMap((clinic) => clinic.slots)
        );

        if (detectedTime) setRequestedTime(detectedTime);
      }

      setStage('area');
      addAssistant(t.askArea);
      return;
    }

    if (stage === 'area') {
      const detectedArea = resolveArea(value);
      setArea(detectedArea);
      setStage('date');
      addAssistant(t.askDate);
      return;
    }

    if (stage === 'date') {
      const lower = value.toLowerCase();

      if (
        lower.includes('today') ||
        lower.includes('இன்று')
      ) {
        setAppointmentDate('Today');
      } else if (
        lower.includes('tomorrow') ||
        lower.includes('நாளை') ||
        lower.includes('டுமாரோ')
      ) {
        setAppointmentDate('Tomorrow');
      } else if (
        lower.includes('day after tomorrow') ||
        lower.includes('நாளை மறுநாள்')
      ) {
        setAppointmentDate('Day after tomorrow');
      } else if (intent.date) {
        setAppointmentDate(intent.date);
      }

      const detectedTime = extractTime(
        value,
        clinics.flatMap((clinic) => clinic.slots)
      );

      if (detectedTime) {
        setRequestedTime(detectedTime);
      }

      setStage('clinic');
      addAssistant(t.clinicsFound);
      return;
    }

    if (stage === 'time') {
      const matchedTime = extractTime(value, selectedClinic.slots);

      if (matchedTime) {
        selectTime(matchedTime);
      } else {
        addAssistant(t.requestedUnavailable);
      }

      return;
    }

    if (stage === 'confirm') {
      const lower = value.toLowerCase();

      if (
        /yes|confirm|okay|ok|ஆம்|ஆமாம்|உறுதி|சரி/.test(lower)
      ) {
        confirmBooking();
      } else if (
        /no|cancel|வேண்டாம்|இல்லை/.test(lower)
      ) {
        setStage('time');
        addAssistant(t.askTime);
      } else {
        addAssistant(t.retry);
      }
    }
  }

  function selectClinic(clinic: Clinic) {
    setSelectedClinic(clinic);

    const matchedSlot = requestedTime
      ? extractTime(requestedTime, clinic.slots) ||
        clinic.slots.find(
          (slot) =>
            normalizeTime(slot) === normalizeTime(requestedTime)
        )
      : undefined;

    if (matchedSlot) {
      setSelectedSlot(matchedSlot);
      setStage('confirm');

      addAssistant(
        `${clinic.name}. ${appointmentDate}, ${matchedSlot}. ${t.confirm}`
      );
      return;
    }

    setSelectedSlot(clinic.nextSlot);
    setStage('time');

    if (requestedTime) {
      addAssistant(
        `${clinic.name}. ${t.requestedUnavailable} ${t.askTime}`
      );
    } else {
      addAssistant(
        `${clinic.name}. ${t.askTime}`
      );
    }
  }

  function selectTime(slot: string) {
    setSelectedSlot(slot);
    setStage('confirm');

    addAssistant(
      `${selectedClinic.name}. ${appointmentDate}, ${slot}. ${t.confirm}`
    );
  }

  function confirmBooking() {
    const id = `SV-${Math.floor(100000 + Math.random() * 900000)}`;

    setReference(id);
    setStage('done');

    addAssistant(
      `${t.booked} ${id}. ${selectedClinic.name}, ${appointmentDate}, ${selectedSlot}. ${t.simulated}`
    );
  }

  function reset() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    window.speechSynthesis?.cancel();

    setMessages([]);
    setStage('welcome');
    setReference('');
    setSpeechError('');
    setDraft('');
    setIsListening(false);

    setSpecialty('General Physician');
    setArea('Tambaram, Chennai');
    setAppointmentDate('Tomorrow');
    setRequestedTime('');

    setSelectedClinic(clinics[0]);
    setSelectedSlot(clinics[0].nextSlot);

    hasGreetedRef.current = true;
    addAssistant(`${t.greeting} ${t.ask}`);
  }

  function changeLanguage(next: Language) {
    if (next === language) return;

    window.speechSynthesis?.cancel();
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsListening(false);
    setSpeechError('');

    setLanguage(next);

    const nextText = ui[next];
    addAssistant(`${nextText.greeting} ${nextText.ask}`);
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest text-white">
            <HeartPulse size={23} />
          </div>

          <div>
            <div className="text-lg font-extrabold tracking-tight">
              SwasthyaVoice
            </div>
            <div className="text-xs font-medium text-muted">
              {t.tagline}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 rounded-full border border-emerald-100 bg-white px-3 py-2 text-xs font-semibold text-forest sm:flex">
            <ShieldCheck size={14} />
            {t.privacy}
          </div>

          <label className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-semibold">
            <Languages size={16} />

            <select
              aria-label="Choose language"
              value={language}
              onChange={(event) =>
                changeLanguage(event.target.value as Language)
              }
              className="bg-transparent outline-none"
            >
              <option value="ta-IN">தமிழ்</option>
              <option value="en-IN">English</option>
            </select>

            <ChevronDown size={13} />
          </label>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-7 px-5 pb-12 pt-3 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
        <section className="flex flex-col justify-between rounded-[2rem] bg-forest p-7 text-white shadow-soft sm:p-10">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-emerald-50">
              <Sparkles size={14} />
              YOUR HEALTHCARE COMPANION
            </div>

            <h1 className="max-w-xl text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl">
              {t.hero}{' '}
              <span className="text-emerald-200">{t.home}</span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-7 text-emerald-50/80">
              {t.description}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white/10 p-4">
              <Languages className="mb-3 text-emerald-200" size={20} />
              <div className="text-sm font-bold">{t.yourLanguage}</div>
              <div className="mt-1 text-xs text-emerald-50/70">
                {t.languages}
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 p-4">
              <Mic className="mb-3 text-emerald-200" size={20} />
              <div className="text-sm font-bold">{t.voiceFirst}</div>
              <div className="mt-1 text-xs text-emerald-50/70">
                {t.natural}
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 p-4">
              <ShieldCheck className="mb-3 text-emerald-200" size={20} />
              <div className="text-sm font-bold">{t.inControl}</div>
              <div className="mt-1 text-xs text-emerald-50/70">
                {t.confirmEach}
              </div>
            </div>
          </div>

          <div className="mt-10 flex items-center gap-3 border-t border-white/15 pt-5 text-xs text-emerald-50/70">
            <Activity size={15} />
            {t.sampleData}
          </div>
        </section>

        <section className="rounded-[2rem] border border-stone-200/80 bg-white p-5 shadow-soft sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-[.16em] text-forest">
                {t.assistant}
              </div>

              <h2 className="mt-1 text-xl font-extrabold">
                {stageLabels[stage][language]}
              </h2>
            </div>

            <button
              onClick={reset}
              className="rounded-xl border border-stone-200 p-2.5 text-muted transition hover:bg-stone-50"
              title={t.startOver}
            >
              <RotateCcw size={17} />
            </button>
          </div>

          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-stone-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-2 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-muted">
            <span>{stageLabels[stage][language]}</span>
            <span>{progress}%</span>
          </div>

          <div
            className="mt-5 h-[235px] space-y-3 overflow-y-auto rounded-2xl bg-[#F7F9F6] p-4"
            aria-live="polite"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === 'user'
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                    message.role === 'user'
                      ? 'rounded-br-md bg-forest text-white'
                      : 'rounded-bl-md border border-stone-100 bg-white text-ink'
                  }`}
                >
                  <div className="mb-1 text-[9px] font-bold uppercase tracking-wider opacity-60">
                    {message.role === 'user' ? 'You' : 'SwasthyaVoice'}
                  </div>

                  {message.text}
                </div>
              </div>
            ))}

            {isListening && (
              <div className="flex items-center gap-2 text-sm font-semibold text-forest">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                {t.listening}
              </div>
            )}
          </div>

          {speechError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900"
            >
              <WifiOff size={15} className="mt-0.5 shrink-0" />
              {speechError}
            </div>
          )}

          {stage === 'welcome' && (
            <div className="mt-5 rounded-2xl border border-emerald-100 bg-mint p-4">
              <div className="text-sm font-bold text-forest">
                {t.trySaying}
              </div>
              <p className="mt-1 text-sm text-ink">{t.example}</p>
            </div>
          )}

          {stage === 'clinic' && (
            <div className="mt-4 space-y-3">
              {clinics.map((clinic) => (
                <button
                  key={clinic.id}
                  onClick={() => selectClinic(clinic)}
                  className="w-full rounded-2xl border border-stone-200 p-4 text-left transition hover:border-emerald-500 hover:bg-emerald-50/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-bold">{clinic.name}</div>
                      <div className="mt-1 text-xs text-muted">
                        {clinic.specialty} · {clinic.doctor}
                      </div>
                      <div className="mt-2 flex items-center gap-1 text-xs text-muted">
                        <MapPin size={12} />
                        {clinic.area} · {clinic.distance}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-extrabold text-forest">
                        ₹{clinic.fee}
                      </div>
                      <div className="mt-1 text-xs text-amber-600">
                        ★ {clinic.rating}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                    <span className="text-muted">{t.nextAvailable}</span>
                    <span className="font-bold text-forest">
                      {clinic.nextSlot}
                      <ArrowRight className="ml-1 inline" size={13} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {stage === 'time' && (
            <div className="mt-5">
              <div className="mb-3 text-sm font-bold">
                {t.availableTimes} · {selectedClinic.name}
              </div>

              {selectedClinic.slots.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {selectedClinic.slots.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => selectTime(slot)}
                      className={`rounded-xl border px-2 py-3 text-sm font-bold ${
                        selectedSlot === slot
                          ? 'border-forest bg-mint text-forest'
                          : 'border-stone-200 hover:border-emerald-500'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">{t.noSlots}</p>
              )}
            </div>
          )}

          {stage === 'confirm' && (
            <div className="mt-5 rounded-2xl border border-emerald-100 bg-mint p-4">
              <div className="mb-3 text-sm font-bold text-forest">
                {t.review}
              </div>

              <Summary
                clinic={selectedClinic}
                date={appointmentDate}
                slot={selectedSlot}
                language={language}
              />

              <button
                onClick={confirmBooking}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#103c2c]"
              >
                <Check size={17} />
                {t.confirmButton}
              </button>
            </div>
          )}

          {stage === 'done' && (
            <div className="mt-5 rounded-2xl border border-emerald-100 bg-mint p-5">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-forest text-white">
                <Check size={24} />
              </div>

              <div className="mt-3 text-center text-lg font-extrabold text-forest">
                {t.done}
              </div>

              <div className="mt-1 text-center text-xs text-muted">
                {t.simulated}
              </div>

              <div className="mt-4 rounded-xl bg-white p-4 text-center">
                <div className="text-[10px] font-bold uppercase tracking-widest text-muted">
                  {t.reference}
                </div>
                <div className="mt-1 text-2xl font-extrabold tracking-wider text-forest">
                  {reference}
                </div>
              </div>

              <div className="mt-4">
                <Summary
                  clinic={selectedClinic}
                  date={appointmentDate}
                  slot={selectedSlot}
                  language={language}
                />
              </div>

              <button
                onClick={reset}
                className="mt-4 w-full rounded-xl border border-forest px-4 py-3 text-sm font-bold text-forest"
              >
                {t.another}
              </button>
            </div>
          )}

          {stage !== 'clinic' &&
            stage !== 'time' &&
            stage !== 'done' && (
              <div className="mt-5 flex flex-col items-center">
                <button
                  onClick={
                    isListening
                      ? () => {
                          recognitionRef.current?.stop();
                          recognitionRef.current = null;
                          setIsListening(false);
                        }
                      : beginListening
                  }
                  className={`group flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg transition ${
                    isListening
                      ? 'animate-pulse bg-rose-500'
                      : 'bg-forest hover:scale-105 hover:bg-[#103c2c]'
                  }`}
                  aria-label={
                    isListening ? 'Stop listening' : 'Start voice input'
                  }
                >
                  {isListening ? <MicOff size={29} /> : <Mic size={30} />}
                </button>

                <div className="mt-3 text-sm font-bold text-forest">
                  {isListening ? t.listening : t.mic}
                </div>

                <div className="mt-1 text-xs text-muted">
                  {isListening ? t.speakNow : t.micOnly}
                </div>
              </div>
            )}

          {stage !== 'done' &&
            stage !== 'clinic' &&
            stage !== 'time' &&
            stage !== 'confirm' && (
              <div className="mt-5 flex items-center gap-2">
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      handleInput(draft);
                    }
                  }}
                  placeholder={t.orType}
                  className="min-w-0 flex-1 rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-600"
                />

                <button
                  onClick={() => handleInput(draft)}
                  disabled={!draft.trim()}
                  className="rounded-xl bg-forest p-3 text-white disabled:opacity-40"
                  aria-label="Send message"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            )}

          {stage === 'confirm' && (
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => {
                  setStage('time');
                  addAssistant(t.askTime);
                }}
                className="flex-1 rounded-xl border border-stone-200 px-3 py-3 text-xs font-bold text-muted"
              >
                <ArrowLeft className="mr-1 inline" size={13} />
                {t.changeTime}
              </button>

              <button
                onClick={() => speak(t.confirm, language)}
                className="flex-1 rounded-xl border border-stone-200 px-3 py-3 text-xs font-bold text-muted"
              >
                <Volume2 className="mr-1 inline" size={13} />
                {t.hearAgain}
              </button>
            </div>
          )}

          <div className="mt-5 flex items-center justify-center gap-2 border-t border-stone-100 pt-4 text-[11px] text-muted">
            <Phone size={13} />
            {t.help}
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 pb-7 text-xs text-muted sm:flex-row lg:px-8">
        <span>© 2026 SwasthyaVoice · {t.footer}</span>
        <span>{t.notMedical}</span>
      </footer>
    </div>
  );
}

function Summary({
  clinic,
  date,
  slot,
  language,
}: {
  clinic: Clinic;
  date: string;
  slot: string;
  language: Language;
}) {
  const labels = ui[language];

  return (
    <div className="space-y-3 text-sm">
      <div className="flex items-start gap-3">
        <MapPin size={16} className="mt-0.5 text-forest" />
        <div>
          <div className="font-bold">{clinic.name}</div>
          <div className="text-xs text-muted">
            {clinic.area} · {clinic.distance}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <CalendarDays size={16} className="text-forest" />
        <span>{date}</span>
      </div>

      <div className="flex items-center gap-3">
        <Clock3 size={16} className="text-forest" />
        <span>{slot}</span>
      </div>

      <div className="flex items-center justify-between border-t border-emerald-100 pt-3">
        <span className="text-muted">{labels.fee}</span>
        <strong>₹{clinic.fee}</strong>
      </div>
    </div>
  );
}

export default App;
