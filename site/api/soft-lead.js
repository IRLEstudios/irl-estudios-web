const { put } = require('@vercel/blob');
const { sendLeadNotification } = require('./_notify');
const { IS_PREVIEW, blobPath } = require('./_env');
const E = require('./_email');

const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'IRL Estudios <inscripciones@irlestudios.com>';
const RESEND_REPLY_TO = process.env.RESEND_REPLY_TO || 'irlestudiosmadrid@gmail.com';

// Lead del imán de PDF del blog (blog-detectar-tonalidad.html): ya desbloquea
// la descarga al instante, así que no recibe este email de bienvenida.
const CURSO_IMAN_BLOG = 'Imán PDF - Detectar Tonalidad';

const COURSE_INFO = {
  'Producción Musical Iniciación': { duracion: '8 sesiones a lo largo de 2 meses', esProduccion: true },
  'Producción Musical Avanzada': { duracion: '8 sesiones a lo largo de 2 meses', esProduccion: true },
  'Diseño Sonoro para audiovisual': { duracion: '4 sesiones a lo largo de 1 mes', esProduccion: false },
  'Directo en Ableton': { duracion: '4 sesiones a lo largo de 1 mes', esProduccion: false },
};

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendWelcomeEmail(lead) {
  if (IS_PREVIEW) return { skipped: 'preview' };
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { skipped: 'no RESEND_API_KEY configured' };

  const info = COURSE_INFO[lead.curso];
  if (!info) return { skipped: `curso no reconocido: ${lead.curso}` };

  const nombre = escapeHtml(lead.nombre);
  const curso = escapeHtml(lead.curso);
  const duracion = escapeHtml(info.duracion);

  const bullets = [
    'Nuestros cursos son 100% presenciales desde el estudio (puedes ver algunas imágenes aquí: https://irlestudios.com/estudio.html) para aplicar lo aprendido de forma práctica desde el primer día.',
    'Los grupos son reducidos, de 4 personas, para poder adaptarnos a las necesidades y objetivos de cada alumno.',
    `${info.duracion}.`,
  ];

  const extraText = info.esProduccion
    ? 'Grabé un vídeo corto contándote cómo son las clases y haciendo un pequeño adelanto de un beat, para que le eches un vistazo antes de decidir: https://youtu.be/zmW5EDQQwds\n\n' +
      'Te adjunto también la guía "Cómo detectar la tonalidad de una canción" (https://irlestudios.com/assets/blog/guia-detectar-tonalidad.pdf) — otro adelanto de cómo trabajamos. Y te invito a echarle un vistazo a nuestro blog (https://irlestudios.com/blog.html), donde ya vamos dando algunas pinceladas de los temas que profundizamos en clase.\n\n'
    : 'Te invito también a echarle un vistazo a nuestro blog (https://irlestudios.com/blog.html), donde ya vamos dando algunas pinceladas de los temas que profundizamos en clase.\n\n';

  const text =
    `Hola ${lead.nombre},\n\n` +
    `Gracias por interesarte en ${lead.curso} en IRL Estudios. No hace falta que decidas nada todavía — te dejo por aquí lo esencial para que le eches un ojo con calma:\n\n` +
    bullets.map((b) => `- ${b}`).join('\n') + '\n\n' +
    extraText +
    `Si tienes cualquier duda —sobre el nivel que hace falta, horarios, o lo que sea— puedes responder directamente a este email, lo leo yo mismo.\n\n` +
    `¡Nos vemos en el estudio!\nAlex · turian boy\nIRL Estudios`;

  const html = E.layout({
    preheader: 'Sin compromiso, solo para que le eches un vistazo con calma.',
    title: `Hola ${nombre}`,
    body:
      E.p(`Gracias por interesarte en <strong style="font-weight:600;">${curso}</strong> en IRL Estudios. No hace falta que decidas nada todavía: te dejo por aquí lo esencial para que le eches un ojo con calma.`) +
      E.list([
        `Cursos 100% presenciales en el ${E.link(E.SITE + '/estudio.html', 'Estudio A')}, para aplicar lo aprendido de forma práctica desde el primer día.`,
        'Grupos reducidos de 4 personas, para adaptarnos a las necesidades y objetivos de cada alumno.',
        `${duracion}.`,
      ]) +
      (info.esProduccion
        ? E.p('Grabé un vídeo corto contándote cómo son las clases y haciendo un pequeño adelanto de un beat:') +
          E.button('https://youtu.be/zmW5EDQQwds', 'Ver la clase de muestra') +
          E.p(`Te dejo también la guía ${E.link(E.SITE + '/assets/blog/guia-detectar-tonalidad.pdf', 'Cómo detectar la tonalidad de una canción')}, otro adelanto de cómo trabajamos, y el ${E.link(E.SITE + '/blog.html', 'blog')}, donde vamos dando pinceladas de lo que profundizamos en clase.`)
        : E.p(`Te invito también a echarle un vistazo al ${E.link(E.SITE + '/blog.html', 'blog')}, donde vamos dando pinceladas de lo que profundizamos en clase.`) +
          E.button(E.SITE + '/cursos.html', 'Ver los cursos')) +
      E.small('Si tienes cualquier duda (el nivel que hace falta, horarios o lo que sea), responde directamente a este email: lo leo yo mismo.') +
      E.p('Nos vemos en el estudio,<br>Alex · turian boy<br><span style="color:#8a8a86;">IRL Estudios</span>', 'margin-top:26px;'),
  });

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to: [lead.email],
        reply_to: RESEND_REPLY_TO,
        subject: `Aquí tienes lo que buscabas sobre ${lead.curso}`,
        html,
        text,
      }),
    });
    const responseBody = await r.json().catch(() => null);
    if (!r.ok) console.error('Resend error response:', JSON.stringify(responseBody));
    return { status: r.status, body: responseBody };
  } catch (err) {
    console.error('Resend error:', err && err.message);
    return { error: err && err.message };
  }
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

  if (!body.nombre || !String(body.nombre).trim()) {
    res.status(400).json({ error: 'Falta el nombre' });
    return;
  }
  if (!body.email || !isValidEmail(body.email)) {
    res.status(400).json({ error: 'Email no válido' });
    return;
  }
  if (!body.curso || !String(body.curso).trim()) {
    res.status(400).json({ error: 'Falta el curso' });
    return;
  }

  const lead = {
    tipo: 'lead_suave',
    nombre: String(body.nombre).trim(),
    email: String(body.email).trim(),
    curso: String(body.curso).trim(),
    campana: body.campana ? String(body.campana).trim().slice(0, 60) : '',
    origen: body.origen ? String(body.origen).trim() : '',
    fecha: new Date().toISOString(),
  };

  const safeEmail = lead.email.replace(/[^a-zA-Z0-9]/g, '_');
  const key = blobPath(`leads/${Date.now()}-soft-${safeEmail}.json`);

  try {
    await put(key, JSON.stringify(lead, null, 2), {
      access: 'public',
      contentType: 'application/json',
      allowOverwrite: false,
    });
    await sendLeadNotification(lead);
    if (lead.curso !== CURSO_IMAN_BLOG) {
      await sendWelcomeEmail(lead);
    }
    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({
      error: 'No se pudo guardar el contacto.',
      detail: err && err.message,
    });
  }
};
