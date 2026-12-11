// Hands the browser a short-lived signed URL for the ElevenLabs voice agent.
// The agent requires auth, so the agent ID alone can't start a call and the
// API key never leaves the server.
const DEFAULT_AGENT_ID = 'agent_0901m9hzahcdfb7r9t2tbd3zvz1t';
const WINDOW_MS = 10 * 60_000;
const MAX_SESSIONS = 6;
const sessionLog = new Map<string, number[]>();

const json = (body: unknown, status: number) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }
});

export default async (request: Request) => {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  if (!key) return json({ error: 'Voice agent is not configured.' }, 503);
  const agentId = process.env.ELEVENLABS_AGENT_ID?.trim() || DEFAULT_AGENT_ID;

  const client = request.headers.get('x-nf-client-connection-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const now = Date.now();
  const recent = (sessionLog.get(client) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_SESSIONS) return json({ error: 'Too many voice sessions. Please try again later.' }, 429);
  recent.push(now); sessionLog.set(client, recent);

  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`, { headers: { 'xi-api-key': key } });
    if (!response.ok) return json({ error: 'Voice agent unavailable.' }, response.status === 429 ? 429 : 502);
    const data = await response.json() as { signed_url?: unknown };
    if (typeof data.signed_url !== 'string') return json({ error: 'Voice agent unavailable.' }, 502);
    return json({ signedUrl: data.signed_url }, 200);
  } catch {
    return json({ error: 'Voice agent unavailable.' }, 502);
  }
};
