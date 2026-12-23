const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const jsonResponse = (body: Record<string, unknown>, status = 200) => new Response(
  JSON.stringify(body),
  { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
);

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char] || char));

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Méthode non autorisée.' }, 405);

  let payload: unknown;
  try { payload = await request.json(); } catch { return jsonResponse({ error: 'Requête invalide.' }, 400); }
  if (!payload || typeof payload !== 'object') return jsonResponse({ error: 'Requête invalide.' }, 400);
  const form = payload as Record<string, unknown>;
  if (typeof form.website === 'string' && form.website.trim()) return jsonResponse({ ok: true });

  const name = typeof form.name === 'string' ? form.name.trim() : '';
  const email = typeof form.email === 'string' ? form.email.trim() : '';
  const message = typeof form.message === 'string' ? form.message.trim() : '';
  const subjects: Record<string, string> = {
    support: 'Aide et support', account: 'Mon compte', recipe: 'Recette ou contenu',
    privacy: 'Données personnelles', other: 'Autre demande',
  };
  const subject = typeof form.subject === 'string' ? subjects[form.subject] : undefined;

  if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !subject || !message || message.length > 5000) {
    return jsonResponse({ error: 'Vérifiez les champs du formulaire.' }, 400);
  }

  const apiKey = Deno.env.get('RESEND_API_KEY');
  const recipient = Deno.env.get('CONTACT_TO_EMAIL');
  const sender = Deno.env.get('CONTACT_FROM_EMAIL');
  if (!apiKey || !recipient || !sender) return jsonResponse({ error: 'Le service de contact n’est pas configuré.' }, 503);

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: email,
        subject: `[Cuist'O] ${subject}`,
        text: `Message envoyé depuis le formulaire Cuist'O\n\nNom : ${name}\nE-mail : ${email}\nObjet : ${subject}\n\n${message}`,
        html: `<h2>Message envoyé depuis le formulaire Cuist'O</h2><p><strong>Nom :</strong> ${escapeHtml(name)}<br><strong>E-mail :</strong> ${escapeHtml(email)}<br><strong>Objet :</strong> ${escapeHtml(subject)}</p><p>${escapeHtml(message).replace(/\r?\n/g, '<br>')}</p>`,
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return jsonResponse({ error: 'L’envoi du message a échoué.' }, 502);
    return jsonResponse({ ok: true });
  } catch {
    return jsonResponse({ error: 'Le service de messagerie est temporairement indisponible.' }, 502);
  }
});
