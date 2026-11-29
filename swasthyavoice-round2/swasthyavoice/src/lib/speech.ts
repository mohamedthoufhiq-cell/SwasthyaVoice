import type { Language } from './i18n';

type RecognitionResult = { transcript: string; confidence: number };
type SpeechRecognitionInstance = {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null; start: () => void; stop: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;
declare global { interface Window { SpeechRecognition?: SpeechRecognitionConstructor; webkitSpeechRecognition?: SpeechRecognitionConstructor } }

export function speak(text: string, language: Language) {
  if (!('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language;
  utterance.rate = 0.92;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function listen(language: Language, onText: (result: RecognitionResult) => void, onError: (reason: string) => void) {
  const Constructor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Constructor) { onError('unsupported'); return null; }
  const recognition = new Constructor();
  recognition.lang = language;
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.onresult = (event) => {
    const result = event.results[0]?.[0];
    if (result?.transcript) onText({ transcript: result.transcript, confidence: result.confidence ?? 0.5 });
  };
  recognition.onerror = (event) => onError(event.error);
  recognition.start();
  return recognition;
}
