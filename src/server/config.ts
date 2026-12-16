// No se lee process.env al importar: el build SSR extrae rutas sin variables.
// Cada acceso valida en runtime y lanza si falta la configuración.

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta configurar ${name}`);
  return value;
}

export function getApiUrl(): string {
  return required('API_URL').replace(/\/+$/, '');
}

export function getAllowedHosts(): string[] {
  return required('NG_ALLOWED_HOSTS')
    .split(',')
    .map((host) => host.trim())
    .filter(Boolean);
}
