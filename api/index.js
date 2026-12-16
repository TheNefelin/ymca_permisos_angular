// Entrypoint del serverless function de Vercel: delega en el handler de Angular SSR.
// CommonJS porque package.json no declara "type": "module"; el import dinámico
// sí puede cargar el bundle ESM del servidor.
module.exports = async (req, res) => {
  const { reqHandler } = await import('../dist/ymca_permisos_angular/server/server.mjs');
  return reqHandler(req, res);
};
