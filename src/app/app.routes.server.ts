import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    // Login público: contenido estático, se renderiza en el servidor.
    path: '',
    renderMode: RenderMode.Server
  },
  {
    // Panel autenticado: se renderiza en el navegador, sin prerender.
    path: '**',
    renderMode: RenderMode.Client
  }
];
