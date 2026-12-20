// Formulario de contacto de la web nueva («Escríbenos» en la portada y «Produce tus canciones» en Estudio).
// Manda el mensaje al correo del estudio con «Responder a» la persona que escribe, así se contesta
// directamente desde el correo. Además se guarda una copia en Blob (contactos/) como registro.
// En las versiones de prueba también llega el correo (solo al propio estudio), con «[Prueba]» en el asunto.
const { put } = require('@vercel/blob');
const { IS_PREVIEW, blobPath } = require('./_env');

const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'IRL Estudios <inscripciones@irlestudios.com>';
const NOTIFY_EMAIL = process.env.RESEND_NOTIFY_EMAIL || 'irlestudiosmadrid' + '@' + 'gmail.com';

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function clip(value, max) {
  return String(value == null ? '' : value).trim().slice(0, max);
}

async function sendContactEmail(c) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { skipped: 'no RESEND_API_KEY configured' };

  const subject = (IS_PREVIEW ? '[Prueba] ' : '') + `Nuevo mensaje: ${c.nombre}${c.tema ? ' — ' + c.tema : ''}`;
  const rows = [['Nombre', c.nombre], ['Email', c.email]];
  if (c.tema) rows.push(['Tema', c.tema]);
  if (c.origen) rows.push(['Desde', c.origen]);

  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\n${c.mensaje}\n\n(Responde a este correo para contestar a ${c.nombre}.)`;
  const html =
    `<div style="font-family:-apple-system,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;color:#111;">` +
    `<p style="margin:0 0 14px;font-weight:600;font-size:18px;">✉️ Nuevo mensaje desde la web</p>` +
    `<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 16px;">` +
    rows.map(([k, v]) => `<tr><td style="font-weight:600;vertical-align:top;padding:3px 12px 3px 0;white-space:nowrap;">${escapeHtml(k)}</td><td style="padding:3px 0;">${escapeHtml(v)}</td></tr>`).join('') +
    `</table>` +
    `<div style="padding:14px 16px;background:#efeee8;white-space:pre-wrap;">${escapeHtml(c.mensaje)}</div>` +
    `<p style="margin:14px 0 0;color:#777;font-size:13px;">Responde a este correo para contestar directamente a ${escapeHtml(c.nombre)}.</p>` +
    `</div>`;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: RESEND_FROM_EMAIL, to: [NOTIFY_EMAIL], reply_to: c.email, subject, html, text }),
  });
  const body = await r.json().catch(() => null);
  if (!r.ok) console.error('Resend contact error:', JSON.stringify(body));
  return { ok: r.ok, status: r.status };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido' });
    return;
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  // trampa para robots: un campo oculto que una persona nunca rellena
  if (body.web) { res.status(200).json({ ok: true }); return; }

  const c = {
    tipo: 'contacto',
    nombre: clip(body.nombre, 120),
    email: clip(body.email, 200),
    tema: clip(body.tema, 80),
    mensaje: clip(body.mensaje, 5000),
    origen: clip(body.origen, 300),
    fecha: new Date().toISOString(),
  };
  if (!c.nombre) { res.status(400).json({ error: 'Falta el nombre' }); return; }
  if (!isValidEmail(c.email)) { res.status(400).json({ error: 'Email no válido' }); return; }
  if (c.mensaje.length < 2) { res.status(400).json({ error: 'Falta el mensaje' }); return; }

  let saved = false;
  try {
    const safeEmail = c.email.replace(/[^a-zA-Z0-9]/g, '_');
    await put(blobPath(`contactos/${Date.now()}-${safeEmail}.json`), JSON.stringify(c, null, 2), {
      access: 'public', contentType: 'application/json', allowOverwrite: false,
    });
    saved = true;
  } catch (err) {
    console.error('Blob contact error:', err && err.message);
  }

  let mail = {};
  try { mail = await sendContactEmail(c); } catch (err) { console.error('Resend contact error:', err && err.message); }

  // solo se da por enviado si ha llegado el correo: la copia en Blob no la mira nadie a diario
  if (mail.ok) res.status(200).json({ ok: true, saved });
  else res.status(500).json({ error: 'No se pudo enviar el mensaje.' });
};
