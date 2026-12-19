// Aísla las versiones de prueba (preview) de la web real.
// Vercel pone VERCEL_ENV = 'preview' en cualquier despliegue que no sea
// de la rama principal (p. ej. la rama de la renovación). Las variables
// de entorno (Blob, Resend, Meta) son las mismas que en producción, así
// que sin esto el /admin de una preview editaría la web real y un
// formulario de prueba crearía un lead real y mandaría emails.
const IS_PREVIEW = process.env.VERCEL_ENV === 'preview';

// En preview todo lo que se guarda en Blob va bajo "preview/".
function blobPath(path) {
  return IS_PREVIEW ? `preview/${path}` : path;
}

module.exports = { IS_PREVIEW, blobPath };
