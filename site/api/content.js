const { put, head } = require('@vercel/blob');
const { requireAuth } = require('./_auth');
const { IS_PREVIEW, blobPath } = require('./_env');

// Nombre del "archivo" dentro de Vercel Blob para cada página.
function blobKeyFor(page) {
  return `content/${page}.json`;
}

// Contenido "de fábrica": si todavía no se ha guardado nada en Blob
// para una página, se sirve el JSON que viene con el propio proyecto
// (carpeta /content) como primer valor por defecto.
// Se usa require() (en vez de fs.readFileSync) porque el empaquetador
// de funciones de Vercel solo incluye en el bundle los archivos a los
// que se llega por require/import estático; con fs.readFileSync sobre
// una ruta dinámica el JSON no se empaquetaba y siempre daba 404.
function readDefaultContent(page) {
  try {
    return require(`../content/${page}.json`);
  } catch {
    return null;
  }
}

// Devuelve el JSON guardado en Blob con ese nombre, o null si no existe.
async function readBlobJson(key) {
  const info = await head(key).catch(() => null);
  if (!info || !info.url) return null;
  // La URL pública del blob se sirve detrás de una CDN que la
  // trata como inmutable; al sobrescribir el mismo pathname puede
  // seguir sirviendo la versión anterior en caché durante un
  // rato. Se rompe la caché añadiendo un parámetro único.
  const bustedUrl = info.url + (info.url.includes('?') ? '&' : '?') + '_v=' + (info.uploadedAt ? new Date(info.uploadedAt).getTime() : Date.now());
  const response = await fetch(bustedUrl, { cache: 'no-store' });
  return response.json();
}

module.exports = async (req, res) => {
  const page = (req.query && req.query.page) || '';
  if (!page || !/^[a-z0-9-]+$/.test(page)) {
    res.status(400).json({ error: 'Parámetro "page" inválido' });
    return;
  }

  if (req.method === 'GET') {
    const fallback = readDefaultContent(page);

    try {
      const blobData = await readBlobJson(blobKeyFor(page));
      // En preview se lee primero lo guardado en la web real y encima
      // lo guardado desde el /admin de la preview, que solo vive ahí.
      const previewData = IS_PREVIEW ? await readBlobJson(blobPath(blobKeyFor(page))) : null;
      if (blobData || previewData) {
        // Se combina con el contenido de fábrica en vez de sustituirlo
        // por completo: así, cualquier campo NUEVO que se añada en el
        // código (p. ej. un post de blog nuevo, o una clave añadida a
        // una página ya editada alguna vez) aparece en producción sin
        // tener que volver a guardar esa página desde /admin. Lo que sí
        // se guardó en Blob para una clave concreta sigue mandando.
        const data = Object.assign({}, fallback, blobData, previewData);
        // Los textos sueltos van dentro de "html": se combinan clave a clave por lo mismo.
        if (page === 'textos') data.html = Object.assign({}, (fallback || {}).html, (blobData || {}).html, (previewData || {}).html);
        // Y los datos de cada curso igual: un campo nuevo de la ficha sale aunque el curso ya se hubiera guardado.
        if (page === 'textos' && fallback) {
          data.cursos = Object.assign({}, data.cursos);
          Object.keys(fallback.cursos || {}).forEach((id) => {
            data.cursos[id] = Object.assign({}, fallback.cursos[id], ((blobData || {}).cursos || {})[id], ((previewData || {}).cursos || {})[id]);
          });
        }
        res.status(200).json(data);
        return;
      }
    } catch (err) {
      // Si Blob falla por lo que sea, caemos al contenido por defecto.
    }

    if (!fallback) {
      res.status(404).json({ error: 'No existe contenido para esta página' });
      return;
    }
    res.status(200).json(fallback);
    return;
  }

  if (req.method === 'PUT') {
    if (!requireAuth(req, res)) return;

    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { body = null; }
    }
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Cuerpo JSON inválido' });
      return;
    }

    try {
      await put(blobPath(blobKeyFor(page)), JSON.stringify(body, null, 2), {
        access: 'public',
        contentType: 'application/json',
        allowOverwrite: true,
        // Sin esto, Blob añade un sufijo aleatorio al nombre del archivo
        // pese a allowOverwrite, así que head(blobKeyFor(page)) nunca
        // encontraba lo guardado (siempre buscaba la ruta "limpia").
        addRandomSuffix: false,
      });
      res.status(200).json({ ok: true });
    } catch (err) {
      res.status(500).json({
        error: 'No se pudo guardar en Vercel Blob. ¿Está creado y conectado el Blob Store del proyecto?',
        detail: err && err.message,
      });
    }
    return;
  }

  res.status(405).json({ error: 'Método no permitido' });
};
