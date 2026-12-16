import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    // Panel autenticado: se renderiza en el navegador, sin prerender.
    path: '**',
    renderMode: RenderMode.Client
  }
];
