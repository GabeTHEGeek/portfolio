const MAX_TEXT_LENGTH = 1200;
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 12;
const requestLog = new Map<string, number[]>();

const json = (body: unknown, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }
});

export default async (request: Request) => {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  if (!request.headers.get('content-type')?.includes('application/json')) return json({ error: 'JSON required.' }, 415);
  const elevenLabsKey = process.env.ELEVENLABS_API_KEY?.trim();
  const openAiKey = process.env.OPENAI_API_KEY ?? process.env.OPEN_AI_KEY;
  if (!elevenLabsKey && !openAiKey) return json({ error: 'Voice provider is not configured.' }, 503);

  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
  const text = typeof body === 'object' && body !== null && 'text' in body ? (body as { text?: unknown }).text : null;
  if (typeof text !== 'string' || !text.trim() || text.length > MAX_TEXT_LENGTH) return json({ error: 'Invalid speech text.' }, 400);
  const format = typeof body === 'object' && body !== null && 'format' in body ? (body as { format?: unknown }).format : 'mp3';
  if (format !== 'pcm' && format !== 'mp3') return json({ error: 'Invalid audio format.' }, 400);

  const client = request.headers.get('x-nf-client-connection-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const now = Date.now();
  const recent = (requestLog.get(client) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) return json({ error: 'Voice rate limit reached.' }, 429);
  recent.push(now); requestLog.set(client, recent);

  const input = text.trim();
  let response: Response | null = null;
  // Gabriel's own voice through ElevenLabs first; OpenAI stays as the fallback so voice never goes silent.
  if (elevenLabsKey) {
    try {
      response = await elevenLabsSpeech(elevenLabsKey, input, format);
    } catch {
      response = null;
    }
    if (response && !response.ok) response = null;
  }
  if (!response && openAiKey) response = await openAiSpeech(openAiKey, input, format);
  if (!response) return json({ error: 'Voice generation failed.' }, 502);
  if (!response.ok || !response.body) return json({ error: 'Voice generation failed.' }, response.status === 429 ? 429 : 502);
  return new Response(response.body, { status: 200, headers: { 'content-type': format === 'pcm' ? 'application/octet-stream' : 'audio/mpeg', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
};

const ELEVENLABS_DEFAULT_VOICE_ID = '3b6fL4BlYd5ltcXSS3ew';
// Normal pace. ElevenLabs accepts 0.7 to 1.2.
const ELEVENLABS_DEFAULT_SPEED = 0.95;
// A short break between sentences so answers sound spoken, not read (Gabriel, 2026-12-10: "reading too fast").
const SENTENCE_PAUSE = '<break time="0.45s" />';
const withSentencePauses = (text: string) => text
  .replace(/[<>]/g, '')
  .replace(/([.!?])\s+(?=["'“‘(]?[A-Z0-9])/g, `$1 ${SENTENCE_PAUSE} `);

const elevenLabsSpeed = () => {
  const configured = Number(process.env.ELEVENLABS_SPEED);
  return Number.isFinite(configured) && configured > 0 ? Math.min(1.2, Math.max(0.7, configured)) : ELEVENLABS_DEFAULT_SPEED;
};

/** ElevenLabs streaming TTS. pcm_24000 is 16-bit mono at 24 kHz, the same PCM the browser player expects. */
const elevenLabsSpeech = (apiKey: string, text: string, format: 'pcm' | 'mp3') => {
  const voiceId = process.env.ELEVENLABS_VOICE_ID?.trim() || ELEVENLABS_DEFAULT_VOICE_ID;
  const outputFormat = format === 'pcm' ? 'pcm_24000' : 'mp3_44100_128';
  return fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/stream?output_format=${outputFormat}`, {
    method: 'POST',
    signal: AbortSignal.timeout(20_000),
    headers: { 'xi-api-key': apiKey, 'content-type': 'application/json', accept: format === 'pcm' ? 'audio/pcm' : 'audio/mpeg' },
    body: JSON.stringify({
      text: withSentencePauses(text),
      model_id: process.env.ELEVENLABS_MODEL_ID?.trim() || 'eleven_multilingual_v2',
      // Gabriel's pick (sample G, 2026-12-10): balanced, sounds most like him. F (stability 0.28, style 0.55) was too erratic.
      voice_settings: { stability: 0.45, similarity_boost: 0.85, style: 0.15, use_speaker_boost: true, speed: elevenLabsSpeed() }
    })
  });
};

const openAiSpeech = (apiKey: string, text: string, format: 'pcm' | 'mp3') => {
  const customVoiceId = process.env.OPENAI_TTS_VOICE_ID?.trim();
  return fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    signal: AbortSignal.timeout(20_000),
    headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OPENAI_TTS_MODEL?.trim() || 'gpt-4o-mini-tts',
      voice: customVoiceId ? { id: customVoiceId } : (process.env.OPENAI_TTS_VOICE?.trim() || 'cedar'),
      input: text,
      instructions: 'Speak warmly, naturally, and concisely. This is an AI-generated voice for Gabriel’s digital counterpart.',
      response_format: format,
      stream_format: 'audio'
    })
  });
};
