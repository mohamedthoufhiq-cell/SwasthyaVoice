# SwasthyaVoice
### Healthcare, heard.

**A voice-first, multilingual healthcare navigation prototype designed to make clinic appointment workflows easier to access for people in India.**

SwasthyaVoice lets users interact through speech or text, navigate a guided clinic appointment workflow, and receive spoken responses in Tamil or English. It combines a simple conversational interface with a sample clinic and appointment system.

> **Project status:** Working prototype. Clinic information, availability, fees and booking confirmations use sample data. No real clinic appointments are created.

---

## The Problem

Accessing digital healthcare services can be difficult when interfaces are complicated, language options are limited, or users are uncomfortable navigating traditional forms.

For people who prefer speaking over typing, conventional appointment interfaces can create unnecessary friction.

SwasthyaVoice explores a simpler approach: make healthcare navigation more conversational, accessible and language-friendly.

## Our Solution

SwasthyaVoice provides a voice-first interface for navigating a sample clinic appointment workflow.

Instead of navigating multiple complicated forms, users can describe what they need, provide appointment details and follow guided steps using speech or text.

### Core Features

| Feature | Description |
|---|---|
| Tamil and English | Multilingual interface and spoken responses |
| Voice interaction | Browser-based speech recognition where supported |
| Text alternative | Text input when speech recognition is unavailable |
| Guided navigation | Step-by-step appointment workflow |
| Clinic discovery | Browse three sample clinics |
| Appointment slots | View sample dates, times and fees |
| Booking review | Review appointment details before confirmation |
| Demo confirmation | Generate a demonstration booking reference |
| Error handling | Messaging for microphone permission, no speech and low-confidence input |
| Responsive interface | Mobile-first layout |

## How It Works

1. **Choose a language** — Select Tamil or English.
2. **Describe your requirement** — Speak or type an appointment request.
3. **Provide your location** — Enter the preferred area.
4. **Choose a date** — Enter the requested appointment date.
5. **Explore clinics** — Select from the available sample clinics.
6. **Choose a time slot** — Select a sample appointment slot.
7. **Review details** — Check the appointment information.
8. **Confirm the demo** — Generate a simulated booking confirmation.

### Example Interaction

A user can say:

`Enakku naalaikku doctor appointment venum`

The application guides the user through the remaining appointment steps.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend application |
| TypeScript | Type-safe application development |
| Vite | Development server and production build |
| Tailwind CSS | Interface styling |
| Web Speech API | Browser-based speech recognition and synthesis |
| Docker | Containerized deployment |
| Nginx | Production frontend serving |

## Architecture Overview

```text
                 USER
                   |
          Voice or Text Input
                   |
                   v
          React + TypeScript UI
                   |
             Language Layer
             /           \
         Tamil          English
             \           /
                   |
                   v
          Speech / Text Layer
                   |
                   v
        Deterministic Intent Logic
                   |
                   v
         Appointment Workflow
                   |
          Sample Clinic Data
                   |
                   v
        Review and Confirmation
                   |
                   v
          Demo Reference Number
```

The current application uses deterministic intent-handling logic and sample data. It does not depend on an external AI API or LLM backend.

## Run the Project Locally

### Prerequisites

- Node.js 20 or later
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/mohamedthoufhiq-cell/SwasthyaVoice.git
cd SwasthyaVoice
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

### 4. Open the application

Visit:

```text
http://localhost:3000
```

## Run with Docker

Docker is the recommended way to reproduce the production frontend environment.

### Prerequisites

- Docker Desktop
- Docker Compose

### Start the application

```bash
git clone https://github.com/mohamedthoufhiq-cell/SwasthyaVoice.git
cd SwasthyaVoice
docker compose up --build
```

Open:

```text
http://localhost:3000
```

To run in the background:

```bash
docker compose up --build -d
```

To stop the application:

```bash
docker compose down
```

No API key or environment file is required to run the current prototype.

## Browser Compatibility

SwasthyaVoice uses browser-provided speech capabilities:

- `SpeechRecognition` / `webkitSpeechRecognition` for speech input.
- `SpeechSynthesis` for spoken responses.

Speech recognition availability and quality depend on the browser, operating system, installed language support, network conditions and microphone permissions.

A browser that does not support speech recognition can still use the text-based workflow.

**Recommended demo environment:** A Chromium-based browser with microphone access enabled.

## Safety, Privacy and Limitations

SwasthyaVoice is an experimental healthcare navigation prototype, not a medical device.

The current version:

- Does not diagnose medical conditions.
- Does not provide clinical recommendations or prescriptions.
- Does not perform emergency triage.
- Does not create real clinic appointments.
- Does not connect to live hospital systems.
- Does not verify real clinic availability or fees.
- Uses sample clinic, slot and appointment-reference data.

Do not enter real patient information or rely on the prototype for medical decisions. For emergencies, contact local emergency services or a qualified healthcare professional.

## Current Limitations

| Area | Current status |
|---|---|
| Clinic information | Sample data |
| Appointment availability | Simulated |
| Booking confirmation | Demonstration only |
| Intent understanding | Deterministic logic |
| Speech recognition | Browser-dependent |
| Tamil-English code-switching | Quality depends on browser speech support |
| Hospital integration | Not implemented |
| Backend booking service | Not implemented |

## Roadmap

The following are future development goals, not existing capabilities.

- Integrate verified healthcare providers and clinic information.
- Develop secure backend appointment services.
- Support real appointment availability and booking.
- Improve Tamil and multilingual speech recognition.
- Evaluate accessibility across devices and user groups.
- Introduce privacy-conscious data handling and consent workflows.
- Conduct pilot testing with healthcare providers.

## Project Structure

```text
SwasthyaVoice/
├── src/
│   ├── data/
│   │   └── clinics.ts
│   ├── lib/
│   │   ├── i18n.ts
│   │   └── speech.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Competition Demo

The recommended demonstration sequence:

1. Launch the application.
2. Switch between Tamil and English.
3. Demonstrate voice input.
4. Demonstrate the text fallback.
5. Navigate the sample appointment workflow.
6. Select a sample clinic and appointment slot.
7. Review and confirm the simulated booking.

The demo should clearly disclose that clinic data and booking confirmation are simulated.

## Repository

**GitHub:**  
https://github.com/mohamedthoufhiq-cell/SwasthyaVoice

---

### Built to explore a simpler way to access healthcare.

**SwasthyaVoice — Healthcare, heard.**
