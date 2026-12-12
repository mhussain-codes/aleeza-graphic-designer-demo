# Aleeza Studio — Demo v4 (Hussain Web Solutions)

Live: https://aleeza-designer-demo.vercel.app/
Backups: v1 ~/workspace/hws/aleeza-demo-v1-backup, v2 ~/workspace/hws/aleeza-demo-v2-backup

## Design concept (research-led)
Award editor portfolios ka lesson: ek strong concept, interface khud edit
jaisa behave kare (running timecode, scrubbable timeline, program monitor).
V3: cream paper + ink + cherry editorial, Instrument Serif italic display,
handwritten annotations, cursor playhead, 4-scene interactive hero
(hook/cut/captions/finish) with live caption typing and reactive waveform,
before/after drag, services as scene rows, 9:16 work frames ready for
samples, marquee, scroll reveal, reduced-motion support. No heavy libs,
single HTML ~38KB (gzip ~13KB) + data.js.

## Flow (unchanged, tested)
Service -> brief (Drive link + reference + format + captions) -> payment
method + TRX ID + screenshot -> verification queue (admin verify/reject)
-> order tracking by order number + WhatsApp number.

## SEO/AEO/GEO
Title/meta/canonical/OG, Person + ProfessionalService + FAQPage JSON-LD,
robots.txt, sitemap.xml, llms.txt, semantic headings, direct-answer FAQ.

## Security (demo)
textContent rendering (XSS-safe), Drive host allowlist https only,
TRX format 8-24 + duplicate reject, screenshot image-only 5MB,
headers via vercel.json (CSP, nosniff, frame deny, referrer, HSTS).
Demo only: orders in localStorage, no real money. Launch par backend DB,
Aleeza login admin, asal payment verification, notification.

## Details update
Sirf data.js edit karein (9 details). Prices DEMO placeholder hain.
Deploy: Vercel connector create_deployment, project aleeza-designer-demo
(prj_rrsJFETJTRXzDyS7QaH8DpqAHpAL), production target, files inline.

## V4 (2026-12-12)
Research PK/BD/UAE/AU/world editing services: hook-first, fixed packages,
reference link, timestamped revisions, status tracking, WhatsApp contact.
New: Hook Lab (niche hooks + caption styles), retention phone scrub,
WhatsApp floating popup (wa.me number in data.js), AI chatbot local
trained engine on data.js services/prices/booking/TRX/Drive/FAQ,
voice input SpeechRecognition + spoken reply toggle. No API key in
frontend; official launch par server proxy + env key, key rotate karein
jo chat mein share hui. Tests: aleeza-v4-test.mjs pass.

## V5 (2026-12-12) — design approved, admin + security + voice
Hussain approved v4 design; rule recorded: vary design every project.
Demo Admin Panel (footer "Demo Admin", demo PIN 2468, not real security):
content/pin badge/kicker/lede/WhatsApp/TikTok, services prices/delivery,
samples image/video clips, chatbot keyword answers, orders view,
export/import/reset. Overrides in localStorage aleeza_content_v1.
Voice: female/male/auto best speechSynthesis voice, natural phrasing
(PKR->rupay, TRX->transaction), side Sound on/off toggle.
Delights: accent switcher, estimate calculator, confetti, progress bar,
back-to-top, keyboard shortcuts (? B C W S T), copy summary.
Security fixes: magic-byte image check, order rate limit, track attempt
limit, chat throttle, safeMedia https/data-image only, cleanText,
maxlengths, CSP object-src/worker-src none + media-src.
Tests: ~/workspace/hws/tools/aleeza-v5-test.mjs 21/21 pass.

## v6 (2026-12-12)
Client-facing clean version: no visible demo/admin text, breathing-room spacing, side tools only AI + WhatsApp.
Studio panel hidden: Ctrl+Shift+A, triple-click logo, or #studio. PIN 739184, 3 wrong tries = 15 min lockout.
Voice: warm short sentences, sentence-by-sentence speech, transaction ID / rupay pronunciation, stop button, listening state, mic barge-in, best natural ur/hi/en voice, male/female select persisted.
Payment screenshot required: type/magic bytes, 20KB-5MB, dimensions/aspect, SHA-256 exact duplicate, perceptual near-duplicate, edited/AI metadata heuristics. Manual verify in studio remains final. Note: client-side checks cannot prove a screenshot is genuine; official site needs server verification.
Tests: ~/workspace/hws/tools/aleeza-v6-test.mjs 21/21.

## v7 (2026-12-12)
Complete clean professional website: header nav About/Services/Work/Process/
FAQ/Contact + TikTok + mobile menu, About with illustrated creator faces
(no fake Aleeza photo), software chips, TikTok @aleeza_graphic_designer
links everywhere + schema sameAs, Contact cards, complete 4-column footer.
Voice agent easy: one big "Baat karo" button, continuous conversation loop
(greet -> listen -> spoken answer -> listen again), stop anytime, male/female
voice, sound toggle, graceful text fallback if browser has no voice.
Backend/database architecture documented in ARCHITECTURE.md; demo orders
structured localStorage, admin hidden. Tests aleeza-v7-test.mjs 15/15.

## V10 voice one step up (2026-12-12)
Hussain: design nahi, sirf voice Bolna level. Minimal UI: bottom floating
talk pill "Talk to Aleeza / Say in any language you speak", rainbow mic orb,
subtle waveform ribbons, one tap talk. Voice: best-voice ranking per
language/gender (natural/neural first, eSpeak penalized; Roman Urdu -> hi/ur
neural, English -> en natural), clause chunking, breathing pauses
(comma 170ms, sentence 340ms, question 420ms, saans +160ms), pitch/rate
micro-variation + declination, emphasis slower on price/numbers, question
pitch up, spoken latency filler, max 2 sentence voice turns, caption sync
per chunk, Chrome keepalive. Tests aleeza-v10-test.mjs 20/20 mocked.
Honest limit: browser TTS timbre device par hai; Bolna asal awaz official
launch par server neural TTS (ElevenLabs/Cartesia/Sarvam) + Bolna config se.

## v11 clean UX (2026-12-12)
Voice panel close/minimize obvious, Escape + mobile back + backdrop close,
panel 100dvh ke andar, pill dismiss, mobile dock saaf (Order/Talk/WhatsApp),
sticky order, service one-click booking, payment 3 steps, voice guide
scroll+highlight. Checklist: UX-CHECKLIST.md. Tests: aleeza-v11-test 23/23.

## v12 (2026-12-12)
Mobile hamburger right corner, center spinning pill removed, side AI button with Chat/Voice tabs, correct WhatsApp logo. Admin: Texts, Services, Clips unlimited, Chatbot Training separate, API Key session-only masked. Tests 23/23 mobile/tablet/laptop. GitHub repo aleeza-graphic-designer-demo pending browser creation (connector 403).
