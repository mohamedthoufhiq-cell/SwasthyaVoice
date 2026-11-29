export type Language = 'en-IN' | 'ta-IN';
export const copy = {
  'en-IN': {
    greeting:'Vanakkam! Welcome to SwasthyaVoice.', ask:'How can I help you today?',
    askSpecialty:'What kind of doctor are you looking for?', askArea:'Which area should I search near?',
    askDate:'When would you like the appointment?', askTime:'Which time works best for you?',
    confirm:'Please check these details. Shall I confirm this appointment?',
    booked:'Your demo appointment is confirmed. Your reference number is',
    retry:'I did not catch that. Please say it again, a little closer to the microphone.',
    noisy:'I am having trouble hearing you. Please move somewhere quieter or type your request.',
    mic:'Tap to speak', listening:'Listening…', start:'Start a conversation',
  },
  'ta-IN': {
    greeting:'வணக்கம்! ஸ்வாஸ்த்யா வாய்ஸுக்கு வரவேற்கிறோம்.', ask:'இன்று நான் உங்களுக்கு எப்படி உதவலாம்?',
    askSpecialty:'உங்களுக்கு எந்த வகை மருத்துவர் வேண்டும்?', askArea:'எந்தப் பகுதியில் தேட வேண்டும்?',
    askDate:'எந்த நாளில் சந்திப்பு வேண்டும்?', askTime:'எந்த நேரம் உங்களுக்கு வசதியாக இருக்கும்?',
    confirm:'இந்த விவரங்களைச் சரிபார்க்கவும். சந்திப்பை உறுதி செய்யலாமா?',
    booked:'உங்கள் மாதிரி சந்திப்பு உறுதி செய்யப்பட்டது. உங்கள் குறிப்பு எண்',
    retry:'எனக்கு சரியாகக் கேட்கவில்லை. மீண்டும் மெதுவாகச் சொல்லுங்கள்.',
    noisy:'உங்கள் குரலைக் கேட்பதில் சிரமம் உள்ளது. அமைதியான இடத்திற்குச் செல்லவும் அல்லது தட்டச்சு செய்யவும்.',
    mic:'பேச அழுத்தவும்', listening:'கேட்கிறது…', start:'உரையாடலைத் தொடங்குங்கள்',
  },
} as const;

export function normalizeIntent(text: string) {
  const value = text.toLowerCase();
  const specialty = /dent|tooth|பல்/.test(value) ? 'Dentist' : /skin|derma|தோல்/.test(value) ? 'Dermatologist' : 'General Physician';
  const date = /today|இன்று/.test(value) ? 'Today' : /day after|நாளை மறுநாள்/.test(value) ? 'Day after tomorrow' : 'Tomorrow';
  const areaMatch = value.match(/(?:near|in|at)\s+([a-z ]{3,30})/);
  return { specialty, date, area: areaMatch?.[1]?.trim() || 'Tambaram, Chennai' };
}
