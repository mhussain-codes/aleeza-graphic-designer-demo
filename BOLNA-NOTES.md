# Bolna Notes — Aleeza Voice Agent (2026-12-12)

Source: https://github.com/bolna-ai/bolna.git, MIT license, clone `~/workspace/bolna-src`.
Bolna = open-source voice agent orchestration: ASR + LLM + TTS over websockets, JSON config.

## Architecture jo seekha
- Pipeline: transcriber (Deepgram/Azure/Google/Sarvam) -> LLM (OpenAI/Gemini/Llama, streaming) -> synthesizer (ElevenLabs/Azure/Cartesia/Sarvam), sab stream, latency kam.
- `bolna/models.py` ConversationConfig: optimize_latency, number_of_words_for_interruption,
  interruption_backoff_period, backchanneling (+start_delay/message_gap), use_fillers,
  hangup_after_silence, check_if_user_online.
- `agent_manager/interruption_manager.py`: 3 lafz se zyada = asal barge-in, chhota ack
  (haan/ok) false interruption, barge-in recovery track hota hai.
- `bolna/prompts.py` LANGUAGE_SWITCH_SYSTEM_PROMPT: matrix language decide karti hai,
  borrowed words/numbers/greetings switch nahi karte, romanized speech asal language hai
  chahe ASR English tag kare, sustained drift = switch, explicit request lazmi nahi.
- FILLER_PROMPT: jawab "Got it/Noted" se shuru na karo, greeting sirf shuru mein.
- Extraction/summarization prompts: call ke baad order details JSON mein nikalna (official launch).

## Demo mein jo apply kiya (voice-agent.js v9)
- detectLang(): Urdu script -> ur, Roman Urdu function words -> roman, warna English.
  1-2 lafz / number / greeting par language nahi badalti. Jawab usi language mein.
- Templates teeno languages mein: greeting, booking flow, thanks, stop, price, unknown.
- Barge-in 3+ lafz, ack words ignore. Backchannel caption "Hmm, sun rahi hoon…".
- Natural filler sochte hue, short turns (max 3 lines), recognition language detected ke mutabiq.
- Language localStorage mein yaad, dobara aane par wahi.

## Official launch (asal Bolna awaz)
- Config tayyar: `bolna-agent-config.json` + prompt `bolna-agent-prompt.md`.
- Server par Bolna chalega, provider keys sirf env mein: DEEPGRAM_API_KEY,
  OPENAI_API_KEY ya GEMINI_API_KEY, ELEVENLABS_API_KEY. Frontend mein kabhi key nahi.
- Asal natural awaz server + TTS provider se aayegi. Demo browser speech hai,
  flow/training asal wala hai, awaz ka engine browser ka hai.
