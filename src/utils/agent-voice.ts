// Live voice conversation with the ElevenLabs agent (Gabriel's cloned voice).
// The SDK loads only when someone starts talking, so page weight is unchanged.
export type AgentVoiceHandlers = {
  onState: (state: 'Speaking' | 'Listening') => void;
  onMessage: (kind: 'question' | 'answer', text: string) => void;
  onEnd: () => void;
};

export type AgentVoiceSession = { end: () => void; setMuted: (muted: boolean) => void };

/** Thrown when the agent can't be reached, so the caller can fall back to the older voice flow. */
export class AgentUnavailableError extends Error {}

export const startAgentVoice = async (handlers: AgentVoiceHandlers): Promise<AgentVoiceSession> => {
  let signedUrl: string;
  try {
    const response = await fetch('/.netlify/functions/ask-gabriel-agent-session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    const data = response.ok ? await response.json() as { signedUrl?: unknown } : {};
    if (typeof data.signedUrl !== 'string') throw new Error('No session');
    signedUrl = data.signedUrl;
  } catch {
    throw new AgentUnavailableError('Voice agent unavailable');
  }
  let Conversation: typeof import('@elevenlabs/client').Conversation;
  try { ({ Conversation } = await import('@elevenlabs/client')); }
  catch { throw new AgentUnavailableError('Voice agent failed to load'); }

  let ended = false;
  const conversation = await Conversation.startSession({
    signedUrl,
    connectionType: 'websocket',
    onModeChange: ({ mode }) => handlers.onState(mode === 'speaking' ? 'Speaking' : 'Listening'),
    onMessage: ({ message, role }) => { if (message?.trim()) handlers.onMessage(role === 'user' ? 'question' : 'answer', message.trim()); },
    onDisconnect: () => { if (!ended) { ended = true; handlers.onEnd(); } }
  });
  return {
    end: () => { ended = true; void conversation.endSession().catch(() => {}); },
    setMuted: (muted) => conversation.setVolume({ volume: muted ? 0 : 1 })
  };
};
