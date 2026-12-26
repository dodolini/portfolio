// Odbiera formularz i wysyła maila przez Resend. Działa na Cloudflare Pages, a przez netlify/functions/contact.js także na Netlify.
// Zmienne w panelu hostingu: RESEND_API_KEY (tajna), CONTACT_TO, opcjonalnie CONTACT_FROM.
const LIMITS = { name: 100, email: 200, message: 5000 };
const COPY = {
  pl: { ok: 'Dzięki, wiadomość wysłana.', bad: 'Sprawdź, czy wszystkie pola są wypełnione poprawnie.', fail: 'Nie udało się wysłać wiadomości. Spróbuj ponownie za chwilę.' },
  en: { ok: 'Thanks, your message has been sent.', bad: 'Please check that every field is filled in correctly.', fail: 'Your message could not be sent. Please try again in a moment.' },
};

export async function onRequestPost({ request, env }) {
  const wantsJson = (request.headers.get('Accept') || '').includes('application/json');
  let lang = 'pl';
  const reply = (status, key) => {
    if (wantsJson) return Response.json({ ok: status === 200 }, { status });
    const back = lang === 'en' ? '/en/' : '/';
    return new Response(`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Dominik Neumann</title><body style="font:20px/1.5 system-ui;padding:15vh 24px;max-width:560px;margin:auto"><p>${COPY[lang][key]}</p><p><a href="${back}">Dominik Neumann</a></p>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  };

  // tylko z tej samej strony
  const origin = request.headers.get('Origin');
  if (origin && URL.canParse(origin) && new URL(origin).host !== new URL(request.url).host || origin === 'null') return reply(403, 'fail');
  if (Number(request.headers.get('Content-Length') || 0) > 50_000) return reply(413, 'bad');

  let form;
  try { form = await request.formData(); } catch { return reply(400, 'bad'); }
  const field = (key) => String(form.get(key) || '').trim();
  if (field('lang') === 'en') lang = 'en';

  // pułapka na boty: człowiek nie widzi tego pola, więc udajemy sukces i nic nie wysyłamy
  if (field('website')) return reply(200, 'ok');

  const name = field('name').replace(/[\r\n]+/g, ' '), email = field('email'), message = field('message');
  const valid = name && message && /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(email)
    && name.length <= LIMITS.name && email.length <= LIMITS.email && message.length <= LIMITS.message;
  if (!valid) return reply(422, 'bad');
  const features = form.getAll('features').map((f) => String(f).slice(0, 60)).slice(0, 20);

  if (!env.RESEND_API_KEY || !env.CONTACT_TO) { console.error('Brak RESEND_API_KEY albo CONTACT_TO'); return reply(503, 'fail'); }
  try {
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: `Zapytanie o stronę: ${name}`,
        text: `Imię: ${name}\nE-mail: ${email}\nJęzyk strony: ${lang}\nNa stronie ma być: ${features.join(', ') || 'nie zaznaczono'}\n\n${message}\n`,
      }),
    });
    if (!sent.ok) { console.error('Resend', sent.status, await sent.text()); return reply(502, 'fail'); }
  } catch (error) { console.error('Resend', error); return reply(502, 'fail'); }
  return reply(200, 'ok');
}
