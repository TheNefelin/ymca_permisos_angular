import { Router } from 'express';
import { getApiUrl } from '../config';
import { copyResponseHeaders, forwardableRequestHeaders } from '../http/proxy-headers';

export const apiProxy = Router();

apiProxy.use(async (req, res) => {
  let target: URL;
  try {
    target = resolveTargetUrl(getApiUrl(), req.originalUrl);
  } catch {
    res.status(500).json({ detail: 'Falta configurar API_URL' });
    return;
  }

  try {
    const body = await readBody(req);
    const upstream = await fetch(target, {
      method: req.method,
      headers: forwardableRequestHeaders(req.headers),
      // Node fetch acepta Uint8Array como body; los tipos DOM no lo reflejan.
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : (body as unknown as BodyInit),
    });

    res.status(upstream.status);
    copyResponseHeaders(upstream.headers, res);
    // Datos autenticados: nunca cachear ni revalidar con ETag (evita 304 con datos viejos).
    res.setHeader('Cache-Control', 'no-store');
    res.removeHeader('ETag');
    res.send(Buffer.from(await upstream.arrayBuffer()));
  } catch {
    res.status(502).json({ detail: 'No se pudo conectar con la API' });
  }
});

// La URL se normaliza antes de usarse: path del front (sin /ssr-api) + API_URL
// debe coincidir con la ruta real del backend. API_URL incluye el prefijo del
// backend (ej. https://host/api).
export function resolveTargetUrl(apiUrl: string, originalUrl: string): URL {
  const base = new URL(apiUrl);
  const path = originalUrl.replace(/^\/ssr-api/, '');
  const target = new URL(`${apiUrl.replace(/\/+$/, '')}${path}`);
  if (target.origin !== base.origin) {
    throw new Error('Destino fuera de la API');
  }
  return target;
}

async function readBody(req: AsyncIterable<Uint8Array>): Promise<Uint8Array | undefined> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of req) chunks.push(chunk);
  if (chunks.length === 0) return undefined;
  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)));
}
