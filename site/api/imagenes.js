// Imágenes y textos de la web nueva (portada, Cursos, Estudio) elegidos desde el /admin.
// Se sirve como JavaScript que se carga de forma bloqueante antes de pintar
// la página, para que las fotos salgan ya correctas (sin parpadeo ni doble
// descarga). Lo que se guarda en el admin es la página de contenido
// "imagenes" (api/content.js); aquí solo se lee.
const { head } = require('@vercel/blob');
const { IS_PREVIEW, blobPath } = require('./_env');

async function readBlobJson(key) {
  const info = await head(key).catch(() => null);
  if (!info || !info.url) return null;
  const url = info.url + (info.url.includes('?') ? '&' : '?') + '_v=' + (info.uploadedAt ? new Date(info.uploadedAt).getTime() : Date.now());
  const r = await fetch(url, { cache: 'no-store' });
  return r.ok ? r.json() : null;
}

module.exports = async (req, res) => {
  let data = {};
  try { data = Object.assign({}, require('../content/imagenes.json')); } catch (e) {}
  try {
    const live = await readBlobJson('content/imagenes.json');
    const prev = IS_PREVIEW ? await readBlobJson(blobPath('content/imagenes.json')) : null;
    Object.assign(data, live, prev);
  } catch (e) { /* si Blob falla, se quedan las de fábrica */ }
  // Textos de la web nueva guardados desde el admin (página "textos"). Solo lo
  // guardado: los valores de fábrica ya vienen en propuestas-paginas.js y el HTML.
  let textos = {};
  try { textos = Object.assign({}, require('../content/textos.json')); } catch (e) {}
  try {
    const live = await readBlobJson('content/textos.json');
    const prev = IS_PREVIEW ? await readBlobJson(blobPath('content/textos.json')) : null;
    const html = Object.assign({}, textos.html, (live || {}).html, (prev || {}).html);
    // Los datos de cada curso, también clave a clave (como en api/content.js).
    const cursos = Object.assign({}, textos.cursos, (live || {}).cursos, (prev || {}).cursos);
    Object.keys(textos.cursos || {}).forEach((id) => {
      cursos[id] = Object.assign({}, textos.cursos[id], ((live || {}).cursos || {})[id], ((prev || {}).cursos || {})[id]);
    });
    textos = Object.assign(textos, live, prev, { html, cursos });
  } catch (e) {}
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  // La CDN la guarda 30 s: tras guardar en el admin, el cambio sale en menos de un minuto.
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=600');
  const js = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
  res.status(200).send('window.IRLIMG=' + js(data) + ';window.IRLTXT=' + js(textos) + ';');
};
