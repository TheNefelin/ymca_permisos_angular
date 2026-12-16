// Carga .env antes de leer process.env. Debe importarse primero en server.ts.
// En producción las variables las inyecta la plataforma y no hay .env.
try {
  process.loadEnvFile('.env');
} catch {
  // Sin .env: se usan las variables del proceso.
}
