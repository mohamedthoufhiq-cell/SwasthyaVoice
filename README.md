# SwasthyaVoice

**Healthcare, heard.** A mobile-first, multilingual voice-first clinic appointment prototype for people in India.

## What works in this prototype
- Tamil and English interface and text-to-speech responses.
- Browser speech recognition when supported by the browser/device.
- Text fallback for browsers without speech recognition or when microphone permission is unavailable.
- Guided appointment flow: describe need → location → date → choose sample clinic → choose slot → review → confirm.
- Three sample clinics, sample fees, appointment slots and generated demo reference number.
- Confirmation before booking; the prototype never contacts a clinic or creates a real appointment.
- Noise/no-speech, low-confidence and permission error messaging.
- Responsive mobile-first UI.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:3000.

## Run with Docker (judge command)

```bash
docker compose up --build
```

Open http://localhost:3000. The Docker image builds the Vite app and serves it with Nginx on port 3000. No API key or `.env` file is required.

## Voice compatibility

The app uses the browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) for speech-to-text and `SpeechSynthesis` for spoken responses. Speech recognition support varies by browser, operating system, language pack, network and microphone permissions. Chromium-based desktop/mobile browsers are the recommended demo environment. If recognition is unavailable, the app offers text input; the main app still works without secrets or external AI services.

## Demo path

1. Select தமிழ் or English.
2. Tap the microphone and say: `Enakku naalaikku doctor appointment venum` (or type it).
3. Enter an area such as `Tambaram, Chennai`.
4. Enter `Tomorrow`.
5. Select Greenleaf Family Clinic.
6. Choose 10:00 AM.
7. Review and press **Confirm demo booking**.
8. Show the generated reference number and the simulated-booking disclaimer.

## Safety and scope

SwasthyaVoice is an appointment-navigation prototype, not a medical device. It does not diagnose, triage, prescribe, process payments, store patient records, or book real clinic appointments. All clinic names, fees, availability and booking references are sample data. Do not use it for emergencies; contact local emergency services or a qualified clinician.

## Project structure

```text
src/
  data/clinics.ts       # Sample clinic data
  lib/i18n.ts           # Language copy and lightweight intent parsing
  lib/speech.ts         # Browser speech input/output adapters
  App.tsx               # Voice flow and appointment UI
  main.tsx              # React entry point
  styles.css            # Tailwind and global styles
Dockerfile
 docker-compose.yml
nginx.conf
.env.example
```

## Environment variables

No variables are required. `.env.example` documents optional future provider settings; the app runs without `.env`.

## Known limitations / next steps
- Speech recognition is browser-dependent and may not work offline; text input is the fallback.
- Tamil-English code-switching quality depends on the browser's installed speech model; the prototype does not claim robust accent normalization.
- Intent parsing is deterministic demo logic, not an LLM or clinical NLP system.
- Real deployment requires clinic partnerships, verified clinic data, secure backend booking APIs, consent/privacy review, monitoring, and human support.
