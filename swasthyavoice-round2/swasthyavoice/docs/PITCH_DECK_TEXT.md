# SwasthyaVoice — Pitch Deck Text

## Slide 1 — Healthcare, heard.
SwasthyaVoice is a multilingual, voice-first healthcare appointment assistant for India. People can describe what they need in a familiar language and receive guided help finding a clinic and choosing an appointment slot.

## Slide 2 — The problem
For elderly people, rural families, daily-wage workers and people with limited digital literacy, booking a clinic visit can mean navigating English-heavy apps, making repeated phone calls, asking someone else to help, or travelling just to ask about availability. The friction is most visible when people need care but are uncomfortable typing or reading complex interfaces.

## Slide 3 — The solution
SwasthyaVoice turns appointment discovery into a conversation. A user speaks their need, location and preferred time. The assistant asks one question at a time, presents nearby clinic options, reads out the selected details, and asks for explicit confirmation. The prototype demonstrates Tamil and English with mixed Tamil-English example input.

## Slide 4 — Who it is for / initial market
Primary users: older adults, rural and peri-urban households, people with limited literacy or digital confidence, and caregivers booking on behalf of family members. India has a very large multilingual population, but this prototype does not claim a validated total addressable market. Initial reachable segment: a 5–10 clinic pilot, targeting about 1,000 users over the pilot period. The pilot should validate demand before scaling estimates.

## Slide 5 — What changes
Today: users may call clinics repeatedly, depend on others to navigate apps, or travel to ask about slots. With SwasthyaVoice: speak naturally, hear the options, compare sample clinics and confirm the intended appointment. The expected benefit is reduced booking friction, greater independence and fewer avoidable enquiries/trips. It does not replace clinical advice.

## Slide 6 — Technology and dependencies
Prototype: React, TypeScript, Vite and Tailwind. Speech-to-text uses the browser Web Speech API when supported; spoken responses use browser SpeechSynthesis. Clinic data and booking are simulated locally. There are no paid AI model dependencies or secret keys in the MVP. If browser speech recognition is unsupported or unavailable, users can type; if speech synthesis is unavailable, on-screen text remains visible. Future AI/ASR services must be benchmarked for Indian languages, privacy, latency and cost, with an open-source/on-device or alternate-provider fallback evaluated before adoption.

## Slide 7 — Trust, safety and main risk
Main risk: speech recognition may mishear regional accents, noisy environments, names, dates or mixed-language phrases. The prototype asks users to confirm details and supports text fallback. A real product must validate recognition with diverse speakers, minimize personal data, encrypt data in transit/at rest, obtain consent, provide human support and never diagnose or prescribe. Current clinic listings and slots are sample data; no real booking is created.

## Slide 8 — Launch plan and measures
Start with 5–10 partner clinics in one Tamil Nadu locality. Recruit through clinic reception desks, community health workers, local NGOs and family caregivers. Run a supervised pilot with 1,000 users. Measure completed bookings, independent completion rate, speech correction rate, median time-to-book, failed sessions and user satisfaction. Initial targets: ≥80% completed demo-to-real booking journey, ≥75% independent completion, and ≥85% intent/field understanding in a manually reviewed pilot dataset. Expand language and geography only after results and safety review.

## Slide 9 — Roadmap
1. Validate Tamil/English speech quality and user needs with local speakers.
2. Integrate verified clinic directories and real availability APIs.
3. Add secure user consent, authentication only where needed, and privacy controls.
4. Pilot with clinic staff and a human-assisted fallback.
5. Add more Indian languages and evaluate on-device speech options to control cost and improve resilience.

## Slide 10 — The ask
Pilot partners: clinics, community organizations and language volunteers. We want to test whether a simple voice-first interaction can make appointment access easier for people who are underserved by text-heavy digital services.
