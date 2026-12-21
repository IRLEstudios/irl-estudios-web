// Plantilla común de los emails, con el mismo lenguaje que la web nueva:
// papel #fafaf7, tinta #111, gris suave, azul Polysix #1c3566, Inter Tight (Helvetica si el correo no la carga),
// logo PNG sin fondo arriba y pie negro con los enlaces, el logo blanco y «Madrid», como en la web.
const SITE = 'https://irlestudios.com';
const C = { bg: '#fafaf7', ink: '#111111', soft: '#8a8a86', line: '#dcdcd6', card: '#efeee8', accent: '#1c3566' };
const FONT = "font-family:'Inter Tight',-apple-system,Helvetica,Arial,sans-serif;";

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Párrafo normal (el contenido ya viene escapado o con enlaces propios).
function p(html, extra) {
  return `<p style="margin:0 0 16px;${FONT}font-size:16px;line-height:1.5;color:${C.ink};${extra || ''}">${html}</p>`;
}
function small(html) {
  return `<p style="margin:0 0 16px;${FONT}font-size:14px;line-height:1.5;color:${C.soft};">${html}</p>`;
}
function link(href, text) {
  return `<a href="${href}" style="color:${C.ink};text-decoration:underline;text-underline-offset:3px;">${text}</a>`;
}
// Botón azul, como «Inscríbete» o «Produce tus canciones» en la web.
function button(href, text) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;"><tr>` +
    `<td style="background:${C.accent};border-radius:14px;">` +
    `<a href="${href}" style="display:inline-block;padding:15px 22px;${FONT}font-size:16px;font-weight:500;letter-spacing:-0.01em;color:#ffffff;text-decoration:none;">${text} &rarr;</a>` +
    `</td></tr></table>`;
}
// Lista sencilla con guion, como los listados de las fichas.
function list(items) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 18px;width:100%;">` +
    items.map((t) => `<tr><td valign="top" style="padding:10px 12px 10px 0;border-top:1px solid ${C.line};${FONT}font-size:15px;line-height:1.45;color:${C.soft};width:14px;">&mdash;</td>` +
      `<td style="padding:10px 0;border-top:1px solid ${C.line};${FONT}font-size:15px;line-height:1.45;color:${C.ink};">${t}</td></tr>`).join('') +
    `</table>`;
}
// Tabla de datos (avisos internos): etiqueta gris a la izquierda, valor a la derecha.
function rows(pairs) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 18px;width:100%;">` +
    pairs.map(([k, v]) => `<tr><td valign="top" style="padding:9px 14px 9px 0;border-top:1px solid ${C.line};${FONT}font-size:14px;color:${C.soft};white-space:nowrap;width:1%;">${esc(k)}</td>` +
      `<td style="padding:9px 0;border-top:1px solid ${C.line};${FONT}font-size:15px;color:${C.ink};">${esc(v)}</td></tr>`).join('') +
    `</table>`;
}
// Bloque gris claro (mensaje del formulario de contacto).
function box(html) {
  return `<div style="margin:0 0 16px;padding:16px 18px;background:${C.card};${FONT}font-size:15px;line-height:1.5;color:${C.ink};white-space:pre-wrap;">${html}</div>`;
}

// title: titular grande; body: HTML del contenido; preheader: texto de vista previa en la bandeja.
function layout({ title, body, preheader }) {
  const a = (href, t) => `<a href="${href}" style="color:rgba(255,255,255,0.75);text-decoration:none;">${t}</a>`;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">` +
    `<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&display=swap" rel="stylesheet"></head>` +
    `<body style="margin:0;padding:0;background:${C.bg};">` +
    (preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>` : '') +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};"><tr><td align="center" style="padding:36px 16px 0;">` +
    `<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">` +
    `<tr><td align="center" style="padding:0 0 34px;"><a href="${SITE}/"><img src="${SITE}/assets/logo-irl.png" alt="IRL Estudios" width="104" style="display:block;width:104px;height:auto;border:0;"></a></td></tr>` +
    `<tr><td style="padding:0 4px;">` +
    (title ? `<h1 style="margin:0 0 22px;${FONT}font-size:34px;line-height:1;font-weight:500;letter-spacing:-0.04em;color:${C.ink};">${title}</h1>` : '') +
    body +
    `</td></tr></table></td></tr>` +
    `<tr><td align="center" style="padding:30px 16px 0;">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.ink};"><tr><td align="center" style="padding:18px 16px 16px;${FONT}font-size:14px;color:rgba(255,255,255,0.75);">` +
    `${a('https://instagram.com/irl_estudios/', 'Instagram')} &middot; ${a(SITE + '/blog.html', 'Blog')} &middot; ${a(SITE + '/cursos.html', 'Cursos')} &middot; ${a('https://radiorelativa.eu/resident/a-7', 'Podcast A-7')}` +
    `<div style="padding:18px 0 6px;"><img src="${SITE}/assets/logo-irl-blanco.png" alt="IRL Estudios" width="90" style="display:inline-block;width:90px;height:auto;border:0;"></div>` +
    `Madrid</td></tr></table>` +
    `</td></tr></table></body></html>`;
}

module.exports = { SITE, esc, p, small, link, button, list, rows, box, layout };
