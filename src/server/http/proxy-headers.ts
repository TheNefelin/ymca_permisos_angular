import type { Response } from 'express';

// Headers que pertenecen a una sola conexión y no se reenvían.
const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

// Headers que maneja el runtime/proxy y no el cliente.
const SKIP_REQUEST = new Set(['host', 'content-length', 'accept-encoding']);

// Los descarta el navegador o los recalcula Express.
const SKIP_RESPONSE = new Set(['set-cookie', 'content-encoding', 'content-length']);

export function forwardableRequestHeaders(headers: NodeJS.Dict<string | string[]>): Headers {
  const result = new Headers();
  for (const [key, value] of Object.entries(headers)) {
    if (value === undefined || SKIP_REQUEST.has(key) || HOP_BY_HOP.has(key)) continue;
    result.set(key, Array.isArray(value) ? value.join(', ') : value);
  }
  return result;
}

export function copyResponseHeaders(upstream: Headers, res: Response): void {
  upstream.forEach((value, key) => {
    if (SKIP_RESPONSE.has(key) || HOP_BY_HOP.has(key)) return;
    res.setHeader(key, value);
  });
  // Set-Cookie puede venir varias veces (sesión + CSRF): no se puede aplanar.
  // getSetCookie existe en el runtime de Node, pero no en los tipos DOM.
  const cookies = (upstream as Headers & { getSetCookie?: () => string[] }).getSetCookie?.() ?? [];
  for (const cookie of cookies) {
    res.append('Set-Cookie', cookie);
  }
}
