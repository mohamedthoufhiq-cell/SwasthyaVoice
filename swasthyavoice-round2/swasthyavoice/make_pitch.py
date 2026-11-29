from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, KeepTogether
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
from reportlab.lib.colors import HexColor

OUT='/mnt/data/swasthyavoice/pitch-deck.pdf'
W,H=landscape(A4)
forest=HexColor('#174D3A'); mint=HexColor('#E6F2E9'); cream=HexColor('#F5F7F2'); ink=HexColor('#20352D'); muted=HexColor('#718078'); gold=HexColor('#D9B66F')
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='Kicker', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=9, leading=12, textColor=forest, spaceAfter=10, tracking=1.5))
styles.add(ParagraphStyle(name='SlideTitle', parent=styles['Title'], fontName='Helvetica-Bold', fontSize=27, leading=31, textColor=forest, alignment=TA_LEFT, spaceAfter=13))
styles.add(ParagraphStyle(name='BodyX', parent=styles['BodyText'], fontName='Helvetica', fontSize=13, leading=19, textColor=ink, spaceAfter=9))
styles.add(ParagraphStyle(name='SmallX', parent=styles['BodyText'], fontName='Helvetica', fontSize=10, leading=14, textColor=muted, spaceAfter=6))
styles.add(ParagraphStyle(name='BulletX', parent=styles['BodyText'], fontName='Helvetica', fontSize=12, leading=17, textColor=ink, leftIndent=13, firstLineIndent=-9, spaceAfter=7))
styles.add(ParagraphStyle(name='Big', parent=styles['Title'], fontName='Helvetica-Bold', fontSize=39, leading=44, textColor=colors.white, alignment=TA_LEFT, spaceAfter=15))
styles.add(ParagraphStyle(name='SubBig', parent=styles['BodyText'], fontName='Helvetica', fontSize=17, leading=24, textColor=HexColor('#E6F2E9')))

def footer(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(muted); canvas.setFont('Helvetica',8)
    canvas.drawString(18*mm, 10*mm, 'SWASTHYAVOICE  •  ROUND 2 PROTOTYPE')
    canvas.drawRightString(W-18*mm,10*mm,f'{doc.page}')
    canvas.restoreState()

def bullet(text): return Paragraph('• '+text, styles['BulletX'])
def make_slide(kicker,title,body, note=None):
    story=[Paragraph(kicker.upper(),styles['Kicker']),Paragraph(title,styles['SlideTitle'])]
    story += body
    if note:
        story += [Spacer(1,8),Paragraph(note,styles['SmallX'])]
    story.append(PageBreak())
    return story

story=[]
# Cover
cover=Table([[Paragraph('SWASTHYAVOICE',ParagraphStyle('brand',fontName='Helvetica-Bold',fontSize=12,textColor=HexColor('#D9B66F'),leading=16)),Paragraph('ROUND 2 · WORKING PROTOTYPE',ParagraphStyle('tag',fontName='Helvetica-Bold',fontSize=9,textColor=HexColor('#E6F2E9'),alignment=2))],[Paragraph('Healthcare access<br/>should sound like <font color="#BFE6C9">home.</font>',styles['Big']),Paragraph('A multilingual, voice-first clinic appointment assistant for India.<br/><br/>Tamil + English prototype · Guided clinic discovery · Confirm-before-book flow',styles['SubBig'])]])
cover.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),forest),('BOX',(0,0),(-1,-1),0,forest),('LEFTPADDING',(0,0),(-1,-1),24),('RIGHTPADDING',(0,0),(-1,-1),24),('TOPPADDING',(0,0),(-1,-1),24),('BOTTOMPADDING',(0,0),(-1,-1),24),('VALIGN',(0,0),(-1,-1),'TOP'),('SPAN',(0,1),(0,1)),('SPAN',(1,1),(1,1))]))
story += [Spacer(1,25*mm),cover,Spacer(1,18*mm),Paragraph('SwasthyaVoice helps people describe what they need in a familiar language, hear relevant options and move through appointment booking without complex forms.',styles['BodyX']),Paragraph('Prototype scope: sample clinic data and simulated booking only. No real appointment is created.',styles['SmallX']),PageBreak()]

story += make_slide('01 · Problem','A simple appointment can become a digital barrier.',[
    Paragraph('For many people, finding and booking a clinic visit is harder than it should be. Text-heavy apps, English-first interfaces, repeated phone calls and unfamiliar forms can exclude people who are more comfortable speaking than typing.',styles['BodyX']),
    bullet('<b>Who feels it:</b> older adults, rural and peri-urban families, daily-wage workers, caregivers and people with limited digital literacy.'),
    bullet('<b>When it hurts:</b> when they need to find a doctor, check availability, arrange a follow-up or book for a family member.'),
    bullet('<b>Current workaround:</b> ask someone else to navigate an app, call clinics repeatedly or travel to enquire about slots.'),
], 'The prototype focuses on appointment access—not diagnosis, triage or treatment.')

story += make_slide('02 · Solution','Make the appointment journey a conversation.',[
    Paragraph('SwasthyaVoice is a multilingual voice-first assistant. A user says what they need in a familiar language. The assistant asks one question at a time, presents sample nearby clinics, helps choose a time and reads the details back before confirmation.',styles['BodyX']),
    bullet('Speak naturally: “Enakku naalaikku doctor appointment venum.”'),
    bullet('Clarify the missing details: area, date and preferred time.'),
    bullet('Compare options: specialty, location, next slot and sample consultation fee.'),
    bullet('Confirm explicitly: read back the clinic, date and time before generating a demo receipt.'),
], 'Voice is the primary interaction; every assistant response is also shown as text for accessibility and recovery.')

story += make_slide('03 · Users & reach','Start with a focused local pilot.',[
    Paragraph('<b>Primary users</b>',styles['BodyX']),
    bullet('Elderly people who prefer speaking to navigating small-screen forms.'),
    bullet('Rural and peri-urban households with inconsistent digital confidence.'),
    bullet('Daily-wage workers and caregivers who need a quick way to compare appointment options.'),
    Paragraph('<b>Initial reachable segment</b>',styles['BodyX']),
    Paragraph('Pilot with 5–10 partner clinics in one Tamil Nadu locality and target approximately 1,000 users during the pilot period. This is an execution target, not a validated market-size claim. Expand only after measuring adoption and service quality.',styles['BodyX']),
])

story += make_slide('04 · What changes','Less navigation. More independence.',[
    bullet('<b>Today:</b> users may call multiple clinics, rely on a family member to complete an app form, or travel to ask whether a slot is available.'),
    bullet('<b>With SwasthyaVoice:</b> users speak their need, hear available options, compare them and confirm the intended appointment.'),
    bullet('<b>Expected value:</b> less booking friction, fewer avoidable enquiries and greater independence for people who prefer local-language conversation.'),
    Paragraph('Pilot success measures',styles['BodyX']),
    bullet('≥80% successful completion of the appointment journey.'),
    bullet('≥75% of users complete the journey without another person operating the app.'),
    bullet('≥85% correct understanding of key voice-request fields in a manually reviewed pilot sample.'),
], 'Targets are proposed pilot goals. They are not measured results.')

story += make_slide('05 · Prototype','A complete, testable booking journey.',[
    bullet('Language selector: Tamil and English.'),
    bullet('Voice capture with visible transcript and text fallback.'),
    bullet('Guided steps: need → area → date → clinic → time → confirmation.'),
    bullet('Three sample clinic cards with specialty, doctor, distance, rating, sample fee and available slots.'),
    bullet('Generated demo reference number and explicit simulated-booking disclaimer.'),
    Paragraph('The project is built with React, TypeScript, Vite and Tailwind CSS. Docker Compose exposes the app on port 3000 and does not require secrets.',styles['BodyX']),
])

story += make_slide('06 · Technology & dependencies','No paid AI key required for the MVP.',[
    bullet('<b>Speech-to-text:</b> browser Web Speech API when supported by the browser and device.'),
    bullet('<b>Text-to-speech:</b> browser SpeechSynthesis for spoken responses.'),
    bullet('<b>Data:</b> local sample clinic and slot data; booking is simulated.'),
    bullet('<b>Fallback:</b> typed input if recognition is unavailable; readable on-screen text if speech synthesis is unavailable.'),
    bullet('<b>Cost resilience:</b> the MVP has no paid model dependency. Future provider use must be benchmarked for language quality, latency, privacy and per-session cost; evaluate open-source/on-device and alternate-provider fallbacks.'),
], 'Speech recognition varies by browser, language pack, network and microphone permissions. The app does not claim reliable offline speech recognition.')

story += make_slide('07 · Risk & trust','The biggest risk is being misunderstood.',[
    Paragraph('Regional accents, background noise and Tamil-English code-switching can cause speech recognition to mishear a location, date or name. A wrong appointment detail can create real inconvenience.',styles['BodyX']),
    bullet('Ask users to review and confirm important details before booking.'),
    bullet('Offer retry, text entry and human-assisted fallback.'),
    bullet('Minimize personal data and use secure transport/storage in a real deployment.'),
    bullet('Use verified clinic directories and live availability before enabling real bookings.'),
    Paragraph('<b>Safety boundary:</b> SwasthyaVoice does not diagnose, prescribe, process payments or handle emergencies. Sample clinics and slots are illustrative only.',styles['BodyX']),
])

story += make_slide('08 · Launch plan','Prove value in one community first.',[
    bullet('<b>Partner:</b> onboard 5–10 clinics in one Tamil Nadu locality and verify their services, slots and contact process.'),
    bullet('<b>Reach:</b> clinic reception desks, community health workers, local NGOs, resident groups and family caregivers.'),
    bullet('<b>Support:</b> run a supervised pilot with a human fallback for speech or booking problems.'),
    bullet('<b>Measure:</b> completed bookings, independent completion, correction rate, median time-to-book, failed sessions and user satisfaction.'),
    bullet('<b>Grow:</b> expand to more localities and languages only after user testing, safety review and clinic operations are reliable.'),
])

story += make_slide('09 · Roadmap','From prototype to trusted service.',[
    bullet('Validate Tamil and English speech quality with speakers across age groups, accents and noisy settings.'),
    bullet('Integrate verified clinic directory and real-time appointment APIs.'),
    bullet('Add consent, privacy controls, secure data handling and audit trails.'),
    bullet('Pilot with clinic staff and an assisted booking pathway.'),
    bullet('Evaluate additional Indian languages and on-device speech options to improve resilience and control costs.'),
])

story += [Paragraph('10 · The ask',styles['Kicker']),Paragraph('Help us test a more human way to access care.',styles['SlideTitle']),Paragraph('We are looking for clinic partners, community organizations and language volunteers to validate whether voice-first appointment discovery makes healthcare access easier for people underserved by text-heavy digital services.',styles['BodyX']),Spacer(1,10),Paragraph('<b>SwasthyaVoice</b> · Healthcare, heard.',ParagraphStyle('end',fontName='Helvetica-Bold',fontSize=18,textColor=forest,leading=24)),Spacer(1,10),Paragraph('Prototype demonstration only. No real bookings, medical advice or patient records are involved.',styles['SmallX'])]

doc=SimpleDocTemplate(OUT,pagesize=landscape(A4),rightMargin=18*mm,leftMargin=18*mm,topMargin=16*mm,bottomMargin=18*mm,title='SwasthyaVoice Pitch Deck',author='SwasthyaVoice')
doc.build(story,onFirstPage=footer,onLaterPages=footer)
print(OUT)
