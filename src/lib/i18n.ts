
export type Language = 'en-IN' | 'ta-IN';

export type Intent = {
  specialty: string;
  area: string;
  date: string;
  time: string;
};

export const copy: Record<
  Language,
  {
    greeting: string;
    ask: string;
    askDate: string;
    askTime: string;
    confirm: string;
    booked: string;
    retry: string;
    noisy: string;
    listening: string;
    mic: string;
  }
> = {
  'en-IN': {
    greeting: 'Hello! Welcome to SwasthyaVoice.',
    ask: 'How can I help you today?',
    askDate: 'Which date would you prefer?',
    askTime: 'Which appointment time would you prefer?',
    confirm: 'Shall I confirm this demo appointment?',
    booked: 'Your demo appointment is confirmed.',
    retry: 'I could not understand that. Please try again.',
    noisy: 'I could not hear you clearly. Please try again.',
    listening: 'Listening...',
    mic: 'Tap to speak',
  },
  'ta-IN': {
    greeting: 'வணக்கம்! ஸ்வாஸ்த்யா வாய்ஸுக்கு வரவேற்கிறோம்.',
    ask: 'இன்று நான் உங்களுக்கு எப்படி உதவலாம்?',
    askDate: 'எந்த நாளில் சந்திப்பு வேண்டும்?',
    askTime: 'எந்த நேரத்தில் சந்திப்பு வேண்டும்?',
    confirm: 'இந்த மாதிரி முன்பதிவை உறுதிப்படுத்தலாமா?',
    booked: 'உங்கள் மாதிரி முன்பதிவு உறுதி செய்யப்பட்டது.',
    retry: 'உங்கள் பதிலைப் புரிந்துகொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    noisy: 'உங்கள் குரலைத் தெளிவாகக் கேட்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    listening: 'கேட்டுக்கொண்டிருக்கிறேன்...',
    mic: 'பேச அழுத்தவும்',
  },
};

export function normalizeTime(value: string): string {
  return value
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/\s+/g, '')
    .replace(/[ம்]$/g, '')
    .trim();
}

export function normalizeIntent(text: string): Intent {
  const value = text.toLowerCase();

  let specialty = 'General Physician';

  if (
    value.includes('dentist') ||
    value.includes('dental') ||
    value.includes('பல்')
  ) {
    specialty = 'Dentist';
  } else if (
    value.includes('skin') ||
    value.includes('dermatologist') ||
    value.includes('தோல்')
  ) {
    specialty = 'Dermatologist';
  } else if (
    value.includes('heart') ||
    value.includes('cardio')
  ) {
    specialty = 'Cardiologist';
  }

  let area = '';

  if (
    value.includes('tambaram') ||
    value.includes('தாம்பரம்') ||
    value.includes('தம்பரம்')
  ) {
    area = 'Tambaram, Chennai';
  } else if (
    value.includes('chromepet') ||
    value.includes('குரோம்பேட்டை')
  ) {
    area = 'Chromepet, Chennai';
  } else if (
    value.includes('pallavaram') ||
    value.includes('பல்லாவரம்')
  ) {
    area = 'Pallavaram, Chennai';
  }

  let date = 'Tomorrow';

  if (
    value.includes('today') ||
    value.includes('இன்று')
  ) {
    date = 'Today';
  } else if (
    value.includes('day after tomorrow') ||
    value.includes('நாளை மறுநாள்')
  ) {
    date = 'Day after tomorrow';
  } else if (
    value.includes('tomorrow') ||
    value.includes('டுமாரோ') ||
    value.includes('நாளை')
  ) {
    date = 'Tomorrow';
  }

  const timeMatch = value.match(
    /(\d{1,2})\s*[:.]\s*(\d{2})\s*(am|pm|a\.m\.|p\.m\.)?/i
  );

  let time = '';

  if (timeMatch) {
    time = `${timeMatch[1]}:${timeMatch[2]}`;

    if (timeMatch[3]) {
      time += ` ${timeMatch[3].replace(/\./g, '').toUpperCase()}`;
    }
  }

  return {
    specialty,
    area,
    date,
    time,
  };
}
