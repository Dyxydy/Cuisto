const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const jsonResponse = (body: Record<string, unknown>, status = 200) => new Response(
  JSON.stringify(body),
  { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
);

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Méthode non autorisée.' }, 405);

  const apiKey = Deno.env.get('GROQ_API_KEY');
  if (!apiKey) return jsonResponse({ error: 'La clé Cuist\u0027o n’est pas configurée côté serveur.' }, 503);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: 'Le corps de la requête doit être un JSON valide.' }, 400);
  }

  if (!payload || typeof payload !== 'object' || !('messages' in payload)) {
    return jsonResponse({ error: 'La requête doit contenir une liste de messages.' }, 400);
  }

  const rawMessages = (payload as { messages?: unknown }).messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0 || rawMessages.length > 24) {
    return jsonResponse({ error: 'La conversation doit contenir entre 1 et 24 messages.' }, 400);
  }

  const messages: { role: 'user' | 'assistant'; content: string }[] = [];
  for (const message of rawMessages) {
    const candidate = message as Record<string, unknown> | null;
    if (
      !candidate ||
      (candidate.role !== 'user' && candidate.role !== 'assistant') ||
      typeof candidate.content !== 'string' ||
      candidate.content.trim().length === 0 ||
      candidate.content.length > 5000
    ) {
      return jsonResponse({ error: 'Un message de la conversation est invalide.' }, 400);
    }
    messages.push({ role: candidate.role, content: candidate.content.trim() });
  }

  if (messages.reduce((total, message) => total + message.content.length, 0) > 24000) {
    return jsonResponse({ error: 'La conversation est trop longue.' }, 413);
  }

  try {
    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: Deno.env.get('GROQ_MODEL') || 'openai/gpt-oss-120b',
        messages,
        max_completion_tokens: 1200,
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!groqResponse.ok) {
      const status = groqResponse.status === 429 ? 429 : 502;
      return jsonResponse({ error: 'Cuist\u0027o n’a pas pu traiter la demande.' }, status);
    }

    const result = await groqResponse.json();
    const reply = result.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) {
      return jsonResponse({ error: 'Cuist\u0027o a renvoyé une réponse vide.' }, 502);
    }

    return jsonResponse({ reply: reply.trim() });
  } catch {
    return jsonResponse({ error: 'Le service Cuist\u0027o est momentanément indisponible.' }, 502);
  }
});

