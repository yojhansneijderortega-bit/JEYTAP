import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// En el sandbox el preview entra por un host público; Vite rechaza hosts
// desconocidos con 403. Fuera del preview (BASE44_PREVIEW_MODE sin "1") no se
// añade nada y se mantiene el comportamiento por defecto de Vite.
function previewAllowedHosts() {
  if (process.env.BASE44_PREVIEW_MODE !== '1') return undefined;

  const hosts = (process.env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS || '')
    .split(',')
    .map((host) => host.trim())
    .filter(Boolean);

  if (process.env.BASE44_PUBLIC_HOST_SUFFIX) {
    // El preview llega como "3000-<sufijo>", que es un prefijo y no un
    // subdominio, así que necesita el host literal además del comodín.
    hosts.push(`3000-${process.env.BASE44_PUBLIC_HOST_SUFFIX}`);
    hosts.push(`.${process.env.BASE44_PUBLIC_HOST_SUFFIX}`);
  }
  if (process.env.BASE44_SANDBOX_HOST_DOMAIN) {
    hosts.push(`.${process.env.BASE44_SANDBOX_HOST_DOMAIN}`);
  }

  return hosts.length > 0 ? hosts : undefined;
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: previewAllowedHosts(),
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
});
